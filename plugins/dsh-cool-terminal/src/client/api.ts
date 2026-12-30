/**
 * Client half of the package-private bridge to the Host routes.
 *
 * Every route answers JSON and never rejects: a transport failure becomes an
 * `{ ok: false }` result the caller renders as one error line. Terminal output
 * is the exception — it arrives on the SSE stream at {@link streamUrl}, which
 * the browser's own `EventSource` owns.
 */

const BASE = '/dsh-cool-terminal/api'

export interface ContextResult {
  readonly ok: boolean
  readonly workdir?: string
  readonly error?: string
}

export interface OpenResult {
  readonly ok: boolean
  readonly terminalId?: string
  readonly pid?: number
  readonly cwd?: string
  readonly shell?: string
  readonly user?: string
  readonly host?: string
  /** Where this terminal's activity comes from: exact shell hooks or client reports. */
  readonly activity?: 'shell' | 'client'
  readonly error?: string
}

export interface ActionResult {
  readonly ok: boolean
  readonly delivered?: boolean
  readonly targetPgid?: number
  readonly resized?: boolean
  readonly cols?: number
  readonly rows?: number
  readonly error?: string
}

export interface ActivitiesResult {
  readonly ok: boolean
  readonly activities?: Record<string, unknown>
  readonly error?: string
}

async function postJson(path: string, body: unknown): Promise<any> {
  try {
    const response = await fetch(`${BASE}${path}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
      credentials: 'same-origin',
    })
    const payload: unknown = await response.json().catch(() => null)
    if (payload === null || typeof payload !== 'object') {
      return { ok: false, error: `HTTP ${response.status}` }
    }
    return payload
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) }
  }
}

/** Ask which workdir the Host would use for this session. */
export function fetchContext(sessionId?: string): Promise<ContextResult> {
  return postJson('/context', { sessionId })
}

/**
 * Allocate a real PTY for one console.
 *
 * `cols`/`rows` are the browser's measurement of the visible terminal. The
 * Host adopts them when it spawns a shell and, when it hands back an existing
 * shell, resizes that shell to them — which is how a console that autostarted
 * before the page could measure its pane gets corrected on reattach.
 *
 * `workspaceId` names the Workspace the terminal must start in; the Host
 * resolves its directory from its own registry. Omitting it uses the session's
 * own workdir, which is what the session-bound console does.
 *
 * `consoleId` is the stable browser-side console id. The Host keys live
 * sessions by it, so a reloaded page asking for the same console gets its
 * existing shell back (with the output it already printed) instead of a new
 * one.
 *
 * `startup` is shell text the Host types into a shell it just spawned, exactly
 * once. It is ignored when an existing shell is reused, so a reload never runs
 * the command a second time.
 */
export function openTerminal(
  sessionId: string | undefined,
  workspaceId: string | undefined,
  cols: number,
  rows: number,
  consoleId: string,
  startup?: string,
): Promise<OpenResult> {
  return postJson('/open', { sessionId, workspaceId, cols, rows, consoleId, startup })
}

/**
 * Deliver keystrokes exactly as typed (no implicit newline conversion).
 *
 * `command` accompanies a submission on shells whose activity the Host cannot
 * observe directly (Windows): it is the verified line the browser is sending,
 * not a reconstruction from individual keystrokes.
 */
export function sendInput(terminalId: string, data: string, command?: string): Promise<ActionResult> {
  return postJson('/input', { terminalId, data, command })
}

/** Resize a live terminal's PTY to the browser's current fitted grid. */
export function resizeTerminal(terminalId: string, cols: number, rows: number): Promise<ActionResult> {
  return postJson('/resize', { terminalId, cols, rows })
}

/** Signal the terminal's foreground process group, e.g. `SIGINT` for Ctrl+C. */
export function sendSignal(terminalId: string, signal: string): Promise<ActionResult> {
  return postJson('/signal', { terminalId, signal })
}

/** Terminate a console's whole process session. */
export function closeTerminal(terminalId: string): Promise<ActionResult> {
  return postJson('/close', { terminalId })
}

/** Seed and return sidebar activity for every console this page knows. */
export function fetchActivities(consoleIds: readonly string[]): Promise<ActivitiesResult> {
  return postJson('/activity', { consoleIds })
}

/** The SSE endpoint streaming one console's output. */
export function streamUrl(terminalId: string): string {
  return `${BASE}/stream?terminalId=${encodeURIComponent(terminalId)}`
}

/** The shared SSE stream carrying every console's activity changes. */
export function activityStreamUrl(): string {
  return `${BASE}/activity/stream`
}
