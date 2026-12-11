/**
 * The AI reading companion's analysis: one model call per chapter.
 *
 * The Host asks the model that DSH is already using for its default selection to
 * name the passages a reader should slow down on, and turns the answer into the
 * character offsets the page draws.
 *
 * The prompt asks for JSON because the answer is a list of quotations, and the
 * parser here is deliberately forgiving in one direction only: a quote that
 * cannot be found in the chapter is dropped, and a malformed answer is an error
 * rather than an empty set of marks. "The model found nothing" and "the model
 * answered something this module could not read" look the same on the page —
 * no dashes — and only one of them is worth a reader waiting through twice.
 */

import { MAX_FOCUS_SPANS, MAX_FOCUS_SHARE, type Chapter, type FocusModel, type FocusRecord } from '../shared/contract.js'
import { locateQuotes } from './focus.js'
import { complete } from './llm.js'

/** Longest one chapter's analysis may run before it is cancelled. */
const ANALYSIS_TIMEOUT_MS = 2 * 60_000

/**
 * Upper bound on the model's answer, in tokens.
 *
 * The answer is a list of short quotations, so a few hundred tokens covers the
 * twelve spans the caps allow; the ceiling is generous so a model that thinks
 * before answering is not cut off mid-object.
 */
const MAX_TOKENS = 4000

/** Characters of the chapter sent to the model. */
const MAX_CHAPTER_CHARS = 40_000

/** One model call's answer, plus the route that produced it. */
export interface AnalysisAnswer {
  quotes: string[]
  /** `provider/model`, recorded in the stored record. */
  model: string
}

/**
 * The system message: what to quote, and what a useful answer looks like.
 *
 * It states the caps rather than leaving them to the clip, because a model that
 * is told "at most a third" writes fewer, denser passages — and the clip is a
 * guard against a bad answer, not a way to shape a good one.
 */
const SYSTEM_PROMPT = [
  '你是阅读辅助工具。读者正在读一章书，你要标出其中最值得放慢速度细读的片段。',
  '只返回 JSON，不要任何解释、代码块标记或前后缀。返回形如：',
  '{"quotes": ["原文片段一", "原文片段二"]}',
  '规则：',
  '1. 每个片段必须是从章节中逐字复制的连续原文，不要改写、不要加省略号、不要拼接不相邻的句子。',
  '2. 片段可以是句子、几个句子或一整段，按内容的重要性决定，通常 1 到 4 个片段。',
  `3. 所有片段的总长度不超过全章文字的 ${Math.round(MAX_FOCUS_SHARE * 100)}%，且不超过 ${MAX_FOCUS_SPANS} 个片段。`,
  '4. 只标出真正的关键处：核心论点、转折、定义、因果链、容易被略读但影响理解的地方。不要标每一个段落。',
  '5. 如果这一章没有值得特别标注的部分，返回 {"quotes": []}。',
].join('\n')

/**
 * The user message: the chapter, with a little context about where it sits.
 *
 * @param bookTitle - the book's title, for a model that benefits from the frame.
 * @param chapter - the chapter to mark.
 */
function userPrompt(bookTitle: string, chapter: Chapter): string {
  const title = chapter.title === '' ? `第 ${chapter.index + 1} 章` : chapter.title
  const body = chapter.text.length > MAX_CHAPTER_CHARS ? chapter.text.slice(0, MAX_CHAPTER_CHARS) : chapter.text
  return [`《${bookTitle}》`, `章节：${title}`, '', '正文：', body].join('\n')
}

/**
 * Pull the quote list out of whatever the model returned.
 *
 * Models wrap JSON in a code fence, or prefix it with a sentence even when told
 * not to, so the first array or object in the answer is what gets parsed. A
 * top-level array of strings is accepted beside the documented object shape.
 *
 * @param raw - the model's complete answer.
 * @returns the quotes, or null when the answer carried no readable list.
 */
function parseQuotes(raw: string): string[] | null {
  const fenced = raw.replace(/^```(?:json)?\s*/iu, '').replace(/```\s*$/u, '').trim()
  const start = fenced.search(/[[{]/u)
  if (start < 0) return null
  const end = Math.max(fenced.lastIndexOf(']'), fenced.lastIndexOf('}'))
  if (end <= start) return null
  let parsed: unknown
  try {
    parsed = JSON.parse(fenced.slice(start, end + 1))
  } catch {
    return null
  }
  if (Array.isArray(parsed)) {
    return parsed.filter((entry): entry is string => typeof entry === 'string')
  }
  if (parsed !== null && typeof parsed === 'object') {
    const quotes = (parsed as Record<string, unknown>).quotes
    if (Array.isArray(quotes)) {
      return quotes.filter((entry): entry is string => typeof entry === 'string')
    }
  }
  return null
}

/**
 * Ask the default model which passages of one chapter to mark.
 *
 * @param ctx - the Host plugin context.
 * @param pinned - the route the settings dialog stored, or null to follow DSH.
 * @param bookTitle - the book's title.
 * @param chapter - the chapter to analyse.
 * @returns the quotes and the route that produced them.
 * @throws when no model is configured, the call fails, or the answer is unreadable.
 */
export async function analyseChapter(
  ctx: any,
  pinned: FocusModel | null,
  bookTitle: string,
  chapter: Chapter,
): Promise<AnalysisAnswer> {
  const { text, model } = await complete(ctx, pinned, 'focus', {
    system: SYSTEM_PROMPT,
    user: userPrompt(bookTitle, chapter),
    maxTokens: MAX_TOKENS,
    timeoutMs: ANALYSIS_TIMEOUT_MS,
  })
  const quotes = parseQuotes(text)
  if (quotes === null) throw new Error('the model answered without a readable quote list')
  return { quotes, model }
}

/**
 * The store record one analysis produces.
 *
 * Kept here rather than in the route so the location rules stay in one place:
 * the route knows about HTTP, and this module knows what a quote means.
 *
 * @param chapter - the chapter that was analysed.
 * @param answer - what the model returned.
 */
export function recordOf(chapter: Chapter, answer: AnalysisAnswer): FocusRecord {
  return locateQuotes(chapter, answer.quotes, answer.model)
}
