/**
 * Durable plugin-wide choices for generated commit messages.
 *
 * The Git plugin owns two questions about the model call that writes its commit
 * messages: which model writes them, and what prompt it is told. Both are plugin
 * preferences rather than repository facts, so the same choice applies to every
 * Workspace and is stored beside the rest of the harness's user data instead of
 * in the working tree — a Git tab must not leave a settings file behind in the
 * repository it is showing.
 *
 * The file is one JSON document at `<dsh home>/cool-git/settings.json`:
 *
 *   {
 *     "version": 2,
 *     "model": { "provider": "…", "model": "…" },
 *     "prompt": "…"
 *   }
 *
 * The pre-rename location, `<dsh home>/dsh-cool-git/settings.json`, is still read
 * while the current path holds no document. Nothing writes there any more: the
 * next save lands on the current path.
 *
 * A missing member is the meaningful state: no `model` means "use DSH's current
 * default selection", and no `prompt` means "use the built-in prompt". The prompt
 * field opens on the built-in text, so whatever it holds when saved is what this
 * file stores — that text verbatim included — and only clearing the field removes
 * the override. A model is never copied that way: following the default selection
 * stays "no member".
 *
 * Reads and writes are serialized through one promise chain. A Generate request
 * reads this file while the settings page may be saving it, and a read that
 * landed between a truncation and the completed write would see an empty
 * document. Serializing inside this process is enough: the file is one user's
 * preferences, and a second DSH process writing it at the same instant is a
 * last-writer-wins case neither process can see.
 *
 * Reading never throws at the route. A missing, unreadable, or malformed file is
 * the same answer as an empty one — the defaults — because a settings file that
 * cannot be parsed is not a reason to refuse to generate a commit message. A
 * write is different: it can fail, and the route reports that failure to the
 * page rather than pretending the choice was stored.
 */

import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'

import { MAX_MODEL_ID_LENGTH, MAX_PROMPT_LENGTH, type MessageModel } from '../shared/contract.js'

/** The plugin-wide overrides; an absent member means "use the default". */
export interface MessageSettings {
  /** The model to call instead of DSH's current default selection. */
  readonly model?: MessageModel
  /** The system prompt to use instead of the built-in one. */
  readonly prompt?: string
}

/** The document's shape, read defensively because it is a file on disk. */
interface StoredDocument {
  readonly version: number
  readonly model?: MessageModel
  readonly prompt?: string
}

/** Serialize this module's reads and writes; see the module note above. */
let queue: Promise<unknown> = Promise.resolve()

/**
 * Run one settings operation after every operation queued before it.
 *
 * @param task - the operation to run.
 * @returns the operation's own result, with its failure passed through.
 */
function serialized<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(task, task)
  queue = run.then(() => undefined, () => undefined)
  return run
}

/**
 * The harness home this deployment keeps user data in.
 *
 * `dshHomePath` is provided by DSH's boot and is the authoritative answer: it
 * folds an explicit configuration and `$DSH_HOME` the same way every other
 * feature does. The environment fallback exists for a host probe or a
 * composition that did not provide the capability, and the last fallback is the
 * default home the same helper would have resolved.
 *
 * @param ctx - the Host plugin context.
 * @returns the absolute harness home.
 */
function harnessHome(ctx: any): string {
  const provided = ctx.get('dshHomePath')
  if (typeof provided === 'function') {
    try {
      const home = provided()
      if (typeof home === 'string' && home !== '') return home
    } catch {
      /* an unreadable capability falls through to the environment */
    }
  }
  const configured = process.env.DSH_HOME
  if (typeof configured === 'string' && configured.trim() !== '') return resolve(configured)
  return join(homedir(), '.dsh')
}

/**
 * The settings document for this deployment.
 *
 * @param ctx - the Host plugin context.
 * @returns the absolute path to read and write.
 */
export function settingsFilePath(ctx: any): string {
  return join(harnessHome(ctx), 'cool-git', 'settings.json')
}

/**
 * The document this plugin wrote before its directory was renamed.
 *
 * Read only, and only while `settingsFilePath` holds no document. Nothing writes
 * here any more, so a file this path names is a leftover its owner may delete
 * once the next save has moved the settings to the current path.
 *
 * @param ctx - the Host plugin context.
 * @returns the absolute path of the pre-rename document.
 */
function legacySettingsFilePath(ctx: any): string {
  return join(harnessHome(ctx), 'dsh-cool-git', 'settings.json')
}

/**
 * Whether a value is a record this module may read fields from.
 *
 * @param value - the value to test.
 * @returns true for a plain object.
 */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * Read one persisted model selection, rejecting anything `llm.stream` could not
 * take.
 *
 * @param value - the stored field.
 * @returns the selection, or undefined when it is absent or unusable.
 */
function parseModel(value: unknown): MessageModel | undefined {
  if (!isRecord(value)) return undefined
  const provider = value.provider
  const model = value.model
  if (typeof provider !== 'string' || provider === '' || provider.length > MAX_MODEL_ID_LENGTH) return undefined
  if (typeof model !== 'string' || model === '' || model.length > MAX_MODEL_ID_LENGTH) return undefined
  const effort = value.reasoningEffort
  return {
    provider,
    model,
    ...(typeof effort === 'string' && effort !== '' && effort.length <= 100 ? { reasoningEffort: effort } : {}),
  }
}

/**
 * Read one persisted prompt, rejecting a value the textarea could not hold.
 *
 * @param value - the stored field.
 * @returns the prompt, or undefined when it is absent or unusable.
 */
function parsePrompt(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined
  if (value.trim() === '' || value.length > MAX_PROMPT_LENGTH) return undefined
  return value
}

/**
 * The document's text, from the current path or the pre-rename one.
 *
 * A path that cannot be read, and one that holds nothing but whitespace, both
 * leave the question open: a document with no bytes holds no settings, and
 * `JSON.parse` would only read it as a malformed file. The first location with
 * something to parse wins, so settings saved before the rename keep working.
 *
 * @param ctx - the Host plugin context.
 * @returns the text to parse, or undefined when neither location holds a document.
 */
async function readDocumentText(ctx: any): Promise<string | undefined> {
  for (const file of [settingsFilePath(ctx), legacySettingsFilePath(ctx)]) {
    let text: string
    try {
      text = await readFile(file, 'utf8')
    } catch {
      continue
    }
    if (text.trim() === '') continue
    return text
  }
  return undefined
}

/**
 * Read the whole document, treating every unreadable state as empty.
 *
 * The field sanitizing happens here rather than at each caller, so a hand-edited
 * file can only ever contribute the fields this plugin knows about.
 *
 * @param ctx - the Host plugin context.
 * @returns the stored settings, or an empty record.
 */
async function readDocument(ctx: any): Promise<MessageSettings> {
  const text = await readDocumentText(ctx)
  if (text === undefined) return {}

  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    return {}
  }
  if (!isRecord(parsed)) return {}
  const model = parseModel(parsed.model)
  const prompt = parsePrompt(parsed.prompt)
  return {
    ...(model === undefined ? {} : { model }),
    ...(prompt === undefined ? {} : { prompt }),
  }
}

/**
 * Write the whole document, creating its directory when needed.
 *
 * @param ctx - the Host plugin context.
 * @param settings - the fields to persist.
 */
async function writeDocument(ctx: any, settings: MessageSettings): Promise<void> {
  const file = settingsFilePath(ctx)
  const document: StoredDocument = {
    version: 2,
    ...(settings.model === undefined ? {} : { model: settings.model }),
    ...(settings.prompt === undefined ? {} : { prompt: settings.prompt }),
  }
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, `${JSON.stringify(document, null, 2)}\n`, 'utf8')
}

/**
 * Read the plugin-wide overrides.
 *
 * @param ctx - the Host plugin context.
 * @returns the stored choices; empty when nothing has been saved.
 */
export function readMessageSettings(ctx: any): Promise<MessageSettings> {
  return serialized(() => readDocument(ctx))
}

/**
 * Replace the plugin-wide overrides with the given choices.
 *
 * An absent `model` or `prompt` removes that override, which is how the page
 * says "use the default again".
 *
 * @param ctx - the Host plugin context.
 * @param next - the choices to store; absent members clear their override.
 */
export function saveMessageSettings(ctx: any, next: MessageSettings): Promise<void> {
  return serialized(async () => {
    const settings: MessageSettings = {
      ...(next.model === undefined ? {} : { model: next.model }),
      ...(next.prompt === undefined ? {} : { prompt: next.prompt }),
    }
    await writeDocument(ctx, settings)
  })
}

/** The result of normalizing one model field from a request body. */
type ModelChoice =
  | { readonly ok: true; readonly value: MessageModel | undefined }
  | { readonly ok: false }

/**
 * Read one request's model field.
 *
 * `null` and an absent field both mean "no override"; an object is accepted only
 * when it names a provider and a model, because the picker is the only thing
 * that writes one and a malformed route body is a bug rather than a choice.
 *
 * @param value - the request body's field.
 * @returns the override, or the refusal to report.
 */
export function readModelChoice(value: unknown): ModelChoice {
  if (value === null || value === undefined) return { ok: true, value: undefined }
  if (!isRecord(value)) return { ok: false }
  // The stored document is read by the same validation: a route may store only
  // what a later read could hand back, and the two cannot drift apart.
  const model = parseModel(value)
  return model === undefined ? { ok: false } : { ok: true, value: model }
}

/** The result of normalizing one prompt field from a request body. */
type PromptChoice =
  | { readonly ok: true; readonly value: string | undefined }
  | { readonly ok: false }

/**
 * Read one request's prompt field.
 *
 * An empty field is the page's way of saying "follow the built-in prompt", so
 * an absent field, a null, and a blank one all mean "no override". Anything else
 * is stored as written, the built-in text included: the field opens on that text,
 * and a reader who saved the box as it stood asked for the words they saw rather
 * than for whatever the built-in prompt says after its next revision.
 *
 * @param value - the request body's field.
 * @returns the override, or the refusal to report.
 */
export function readPromptChoice(value: unknown): PromptChoice {
  if (value === null || value === undefined) return { ok: true, value: undefined }
  if (typeof value !== 'string' || value.length > MAX_PROMPT_LENGTH) return { ok: false }
  if (value.trim() === '') return { ok: true, value: undefined }
  return { ok: true, value }
}
