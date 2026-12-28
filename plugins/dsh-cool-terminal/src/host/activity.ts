/**
 * Per-console command activity.
 *
 * The shell reports accepted commands and prompt returns as private OSC
 * markers. This module removes those markers from the PTY byte stream, keeps
 * the last command per console, and fans the current activity out to every
 * open sidebar. A command is displayed without a prompt, in one line; it is
 * never inferred from terminal output or from individual keystrokes.
 */

import { createHash } from 'node:crypto'
import { closeSync, fstatSync, mkdirSync, openSync, readSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

/** Where the terminal plugin keeps state that belongs to it rather than a workspace. */
export const STATE_DIR = join(homedir(), '.dsh', 'cool-terminal')

/** One shell history file per console, named after its console id. */
export const HISTORY_DIR = join(STATE_DIR, 'history')

/** One last-command record per console. */
const ACTIVITY_DIR = join(STATE_DIR, 'activity')

/** Bound the displayable command text without affecting the shell's own history. */
const MAX_COMMAND_LENGTH = 32_768

/** Read only the tail of a legacy history file when seeding an old console. */
const HISTORY_TAIL_BYTES = 64 * 1024

/** SSE keepalive cadence for the shared activity stream. */
const KEEPALIVE_MS = 20_000

/** The private OSC introducer emitted by the zsh and bash integration. */
const MARKER_PREFIX = Buffer.from('\x1b]1337;DSHCT;', 'ascii')

/** Bound a partial marker so malformed output cannot grow the pending buffer forever. */
const MAX_PENDING_MARKER_BYTES = 1024 * 1024

const BEL = 0x07
const ESC = 0x1b
const ST_FINAL = 0x5c

/** The activity a sidebar renders for one console. */
export type TerminalActivityPhase = 'running' | 'idle' | 'never'

/** One console's command phase plus its current or most recent command. */
export interface TerminalActivity {
  readonly phase: TerminalActivityPhase
  readonly command?: string
}

/** One semantic event recovered from the private OSC marker. */
export type ActivityMarker =
  | { readonly type: 'run'; readonly command?: string }
  | { readonly type: 'idle' }

/** A filesystem-safe, collision-free stem for one console id. */
export function historyStem(consoleId: string): string {
  const readable = consoleId.replace(/[^A-Za-z0-9._-]+/g, '_').slice(0, 48)
  const digest = createHash('sha1').update(consoleId).digest('hex').slice(0, 10)
  return `${readable}-${digest}`
}

/** The shell history file shared with a console's shell process. */
export function historyFilePath(consoleId: string): string {
  return join(HISTORY_DIR, `${historyStem(consoleId)}.history`)
}

/** The sidecar holding only what a sidebar preview needs to remember. */
function activityFilePath(consoleId: string): string {
  return join(ACTIVITY_DIR, `${historyStem(consoleId)}.json`)
}

/** Trim a command sentinel without touching meaningful inner whitespace. */
function cleanCommand(command: unknown): string | undefined {
  if (typeof command !== 'string' || command.trim() === '') return undefined
  return command.length > MAX_COMMAND_LENGTH ? command.slice(0, MAX_COMMAND_LENGTH) : command
}

function readPersistedCommand(consoleId: string): string | undefined {
  try {
    const raw = JSON.parse(
      // Reading is synchronous because seeding happens during the snapshot
      // route and both files live in the plugin's own small state directory.
      readTextFile(activityFilePath(consoleId)),
    ) as unknown
    if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) return undefined
    return cleanCommand((raw as Record<string, unknown>).lastCommand)
  } catch {
    return undefined
  }
}

function readTextFile(path: string): string {
  const fd = openSync(path, 'r')
  try {
    const size = fstatSync(fd).size
    const buffer = Buffer.alloc(size)
    readSync(fd, buffer, 0, size, 0)
    return buffer.toString('utf8')
  } finally {
    closeSync(fd)
  }
}

function writePersistedCommand(consoleId: string, command: string): void {
  try {
    mkdirSync(ACTIVITY_DIR, { recursive: true })
    writeFileSync(
      activityFilePath(consoleId),
      JSON.stringify({ lastCommand: command }),
      { encoding: 'utf8', mode: 0o600 },
    )
  } catch {
    /* preview persistence must never keep a shell from running */
  }
}

/**
 * Read the latest command from a console's legacy shell history.
 *
 * New commands arrive through the shell markers, so this is only the seed for
 * consoles opened before activity tracking existed. zsh's extended format
 * prefixes each entry with `: timestamp:elapsed;`; bash stores one entry per
 * line and may prefix it with a timestamp comment.
 */
export function readLastHistoryCommand(consoleId: string): string | undefined {
  const path = historyFilePath(consoleId)
  let fd: number | undefined
  try {
    fd = openSync(path, 'r')
    const size = fstatSync(fd).size
    if (size <= 0) return undefined
    const length = Math.min(size, HISTORY_TAIL_BYTES)
    const buffer = Buffer.alloc(length)
    readSync(fd, buffer, 0, length, size - length)
    const lines = buffer.toString('utf8').replace(/\r/g, '').split('\n')
    while (lines.length > 0 && lines[lines.length - 1].trim() === '') lines.pop()

    let zshStart = -1
    for (let i = lines.length - 1; i >= 0; i -= 1) {
      if (/^: \d+:\d+;/.test(lines[i])) {
        zshStart = i
        break
      }
    }
    if (zshStart >= 0) {
      const first = lines[zshStart].replace(/^: \d+:\d+;/, '')
      return cleanCommand([first, ...lines.slice(zshStart + 1)].join('\n'))
    }

    let index = lines.length - 1
    while (index >= 0 && /^#\d+$/.test(lines[index].trim())) index -= 1
    return index < 0 ? undefined : cleanCommand(lines[index])
  } catch {
    return undefined
  } finally {
    if (fd !== undefined) {
      try {
        closeSync(fd)
      } catch {
        /* the descriptor is already gone */
      }
    }
  }
}

/** Decode the payload after the private OSC prefix. */
function decodeMarker(body: string): ActivityMarker | undefined {
  if (body === 'idle') return { type: 'idle' }
  if (body === 'run') return { type: 'run' }
  if (!body.startsWith('run;')) return undefined
  const encoded = body.slice(4)
  if (encoded === '' || !/^[A-Za-z0-9+/]*={0,2}$/.test(encoded)) return { type: 'run' }
  try {
    const command = Buffer.from(encoded, 'base64').toString('utf8')
    return cleanCommand(command) === undefined ? { type: 'run' } : { type: 'run', command }
  } catch {
    return { type: 'run' }
  }
}

/**
 * Split private activity markers out of a PTY byte stream.
 *
 * Chunks arrive at arbitrary byte boundaries, so a partial introducer or
 * partial marker is carried into the next call. Everything outside a marker
 * is returned byte-for-byte in `output`, in order.
 */
export class ActivityOutputParser {
  private pending = Buffer.alloc(0)

  push(chunk: Buffer): { output: Buffer; markers: ActivityMarker[] } {
    const parts: Buffer[] = []
    const markers: ActivityMarker[] = []
    let input = this.pending.length === 0 ? chunk : Buffer.concat([this.pending, chunk])
    this.pending = Buffer.alloc(0)

    while (input.length > 0) {
      const start = input.indexOf(MARKER_PREFIX)
      if (start < 0) {
        const keep = suffixOverlap(input, MARKER_PREFIX)
        const end = input.length - keep
        if (end > 0) parts.push(Buffer.from(input.subarray(0, end)))
        if (keep > 0) this.pending = Buffer.from(input.subarray(end))
        input = Buffer.alloc(0)
        break
      }

      if (start > 0) parts.push(Buffer.from(input.subarray(0, start)))
      const rest = input.subarray(start + MARKER_PREFIX.length)
      let end = -1
      let terminatorLength = 0
      for (let i = 0; i < rest.length; i += 1) {
        if (rest[i] === BEL) {
          end = i
          terminatorLength = 1
          break
        }
        if (rest[i] === ESC && rest[i + 1] === ST_FINAL) {
          end = i
          terminatorLength = 2
          break
        }
      }
      if (end < 0) {
        const held = Buffer.from(input.subarray(start))
        if (held.length > MAX_PENDING_MARKER_BYTES) {
          // A broken sender must not be able to hold all future output forever.
          parts.push(held)
        } else {
          this.pending = held
        }
        input = Buffer.alloc(0)
        break
      }

      const marker = decodeMarker(rest.subarray(0, end).toString('utf8'))
      if (marker !== undefined) markers.push(marker)
      input = Buffer.from(rest.subarray(end + terminatorLength))
    }

    return {
      output: parts.length === 0 ? Buffer.alloc(0) : Buffer.concat(parts),
      markers,
    }
  }
}

/** Longest suffix of `buffer` that is a prefix of `pattern`. */
function suffixOverlap(buffer: Buffer, pattern: Buffer): number {
  const limit = Math.min(buffer.length, pattern.length - 1)
  for (let length = limit; length > 0; length -= 1) {
    if (buffer.subarray(buffer.length - length).equals(pattern.subarray(0, length))) return length
  }
  return 0
}

/** Write one named SSE event. */
function writeEvent(res: any, event: string, data: unknown): void {
  if (res.writableEnded) return
  try {
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
  } catch {
    /* the stream's close handler removes it */
  }
}

/** One shared activity tracker for every live console and sidebar. */
export class ActivityTracker {
  private readonly lastCommands = new Map<string, string>()
  private readonly running = new Map<string, { sessionId: string; command?: string }>()
  private readonly known = new Set<string>()
  private readonly streams = new Set<any>()
  private keepalive: NodeJS.Timeout | undefined

  /** Whether a console's phase or preview differs from what was last sent. */
  snapshotFor(consoleId: string): TerminalActivity {
    const running = this.running.get(consoleId)
    if (running !== undefined) {
      return running.command === undefined
        ? { phase: 'running' }
        : { phase: 'running', command: running.command }
    }
    const last = this.lastCommands.get(consoleId)
    return last === undefined
      ? { phase: 'never' }
      : { phase: 'idle', command: last }
  }

  /** Seed old histories lazily and return the requested consoles' states. */
  seed(consoleIds: readonly string[]): Record<string, TerminalActivity> {
    const activities: Record<string, TerminalActivity> = {}
    for (const consoleId of consoleIds) {
      if (typeof consoleId !== 'string' || consoleId === '') continue
      this.known.add(consoleId)
      if (!this.lastCommands.has(consoleId)) {
        const seeded = readPersistedCommand(consoleId) ?? readLastHistoryCommand(consoleId)
        if (seeded !== undefined) {
          this.lastCommands.set(consoleId, seeded)
          writePersistedCommand(consoleId, seeded)
        }
      }
      activities[consoleId] = this.snapshotFor(consoleId)
    }
    return activities
  }

  /** A command started in one live session. */
  setRunning(consoleId: string, sessionId: string, command?: string): void {
    if (consoleId === '' || sessionId === '') return
    const before = JSON.stringify(this.snapshotFor(consoleId))
    this.known.add(consoleId)
    const clean = cleanCommand(command)
    if (clean !== undefined) this.remember(consoleId, clean)
    this.running.set(consoleId, clean === undefined ? { sessionId } : { sessionId, command: clean })
    this.publishIfChanged(consoleId, before)
  }

  /** The shell returned to its prompt in one live session. */
  setIdle(consoleId: string, sessionId: string): void {
    if (consoleId === '') return
    const before = JSON.stringify(this.snapshotFor(consoleId))
    const current = this.running.get(consoleId)
    if (current?.sessionId === sessionId) this.running.delete(consoleId)
    this.publishIfChanged(consoleId, before)
  }

  /** A history-derived command, used for shells without a preexec marker. */
  setLastCommand(consoleId: string, command: string): void {
    if (consoleId === '') return
    const before = JSON.stringify(this.snapshotFor(consoleId))
    this.known.add(consoleId)
    this.remember(consoleId, command)
    this.publishIfChanged(consoleId, before)
  }

  /** A live shell ended; its command is no longer running. */
  sessionEnded(consoleId: string, sessionId: string): void {
    if (consoleId === '') return
    const before = JSON.stringify(this.snapshotFor(consoleId))
    const current = this.running.get(consoleId)
    if (current?.sessionId === sessionId) this.running.delete(consoleId)
    this.publishIfChanged(consoleId, before)
  }

  /** Attach a sidebar's SSE stream and give it the current snapshot. */
  attachStream(res: any): void {
    res.writeHead(200, {
      'content-type': 'text/event-stream; charset=utf-8',
      'cache-control': 'no-store, no-cache, must-revalidate',
      connection: 'keep-alive',
      'x-accel-buffering': 'no',
    })
    res.flushHeaders?.()
    res.write('retry: 1000\n\n')
    this.streams.add(res)
    this.ensureKeepalive()
    const activities: Record<string, TerminalActivity> = {}
    for (const consoleId of this.known) activities[consoleId] = this.snapshotFor(consoleId)
    writeEvent(res, 'snapshot', { activities })

    const detach = (): void => {
      this.streams.delete(res)
      if (this.streams.size === 0) this.stopKeepalive()
    }
    res.on('close', detach)
    res.on('error', detach)
  }

  /** Close every sidebar stream and release the keepalive timer. */
  dispose(): void {
    this.stopKeepalive()
    for (const stream of this.streams) {
      try {
        stream.end()
      } catch {
        /* the browser already left */
      }
    }
    this.streams.clear()
  }

  private remember(consoleId: string, command: string): boolean {
    const clean = cleanCommand(command)
    if (clean === undefined || this.lastCommands.get(consoleId) === clean) return false
    this.lastCommands.set(consoleId, clean)
    writePersistedCommand(consoleId, clean)
    return true
  }

  private publishIfChanged(consoleId: string, before: string): void {
    const activity = this.snapshotFor(consoleId)
    if (JSON.stringify(activity) === before) return
    const payload = { consoleId, activity }
    for (const stream of this.streams) {
      try {
        writeEvent(stream, 'activity', payload)
      } catch {
        /* the stream's close handler removes it */
      }
    }
  }

  private ensureKeepalive(): void {
    if (this.keepalive !== undefined) return
    this.keepalive = setInterval(() => {
      for (const stream of this.streams) {
        try {
          if (!stream.writableEnded) stream.write(':\n\n')
        } catch {
          /* the close event will clean it up */
        }
      }
    }, KEEPALIVE_MS)
    this.keepalive.unref?.()
  }

  private stopKeepalive(): void {
    if (this.keepalive === undefined) return
    clearInterval(this.keepalive)
    this.keepalive = undefined
  }
}
