/**
 * The companion's translation call: one chapter, block by block.
 *
 * The answer is asked for as plain lines rather than JSON, and in the same block
 * order as the request, because that order is what lets the page place each
 * translation under the paragraph it belongs to. A model that merges, splits or
 * skips a paragraph is caught by the count check in `recordTranslation` and the
 * whole answer is refused — the only safe failure here, since a shifted list
 * would put every later paragraph's translation under the wrong text.
 */

import type { Chapter, FocusModel, TranslationRecord } from '../shared/contract.js'
import { complete } from './llm.js'
import { blocksOf, recordTranslation } from './translations.js'

/**
 * Longest one chapter's translation may run before it is cancelled.
 *
 * Longer than the analysis call's two minutes: a whole chapter is being
 * rewritten rather than a dozen quotations located, and a book the reader is
 * already reading is worth waiting on.
 */
const TRANSLATION_TIMEOUT_MS = 4 * 60_000

/**
 * Upper bound on the answer, in tokens.
 *
 * A translated chapter is roughly as long as the original in tokens, so the
 * ceiling is generous: 40,000 characters of a dense script can need most of this.
 */
const MAX_TOKENS = 16_000

/** Characters of the chapter sent to the model. */
const MAX_CHAPTER_CHARS = 40_000

/**
 * The system message.
 *
 * The one-line-per-paragraph rule is what makes the block pairing checkable:
 * every output line is one input paragraph, in order, with nothing added or
 * dropped. The prompt says so twice — the count and the discipline — because
 * "translate these paragraphs" alone invites a model to fold a short dialogue
 * line into the narration beside it.
 */
const SYSTEM_PROMPT = [
  '你是翻译工具。读者在读一本书，你要把这一章的若干段文字翻译成读者指定的语言。',
  '输出规则：',
  '1. 输入有多少段，输出就有多少行，一行一段，顺序与输入完全一致。',
  '2. 不要添加原文没有的内容，不要合并段落，不要拆分段落，不要添加解释、标题或编号。',
  '3. 只输出译文本身，不要代码块标记，不要任何前后缀。',
  '4. 人名、地名与专有名词按通行的译法翻译；数字与标点按目标语言的习惯书写。',
  '5. 如果某段本来就是目标语言，原样输出该段。',
].join('\n')

/**
 * The user message: the language, then the chapter's blocks one per line.
 *
 * @param language - the language the reader asked for, as they named it.
 * @param chapter - the chapter to translate.
 * @param blocks - its blocks, in reading order.
 */
function userPrompt(language: string, chapter: Chapter, blocks: readonly string[]): string {
  const title = chapter.title === '' ? '' : `章节：${chapter.title}\n`
  return [
    `目标语言：${language}`,
    title,
    `共 ${blocks.length} 段，请逐行翻译：`,
    blocks.join('\n'),
  ].join('\n').slice(0, MAX_CHAPTER_CHARS)
}

/**
 * Translate one chapter.
 *
 * @param ctx - the Host plugin context.
 * @param pinned - the route the settings dialog stored, or null to follow DSH.
 * @param language - the language the reader asked for.
 * @param chapter - the chapter to translate.
 * @returns the record to store.
 * @throws when no model is configured, the call fails, or the answer holds a
 *   different number of blocks than the chapter.
 */
export async function translateChapter(
  ctx: any,
  pinned: FocusModel | null,
  language: string,
  chapter: Chapter,
): Promise<TranslationRecord> {
  const blocks = blocksOf(chapter.text)
  if (blocks.length === 0) throw new Error('this chapter is empty')
  const answer = await complete(ctx, pinned, 'translate', {
    system: SYSTEM_PROMPT,
    user: userPrompt(language, chapter, blocks),
    maxTokens: MAX_TOKENS,
    timeoutMs: TRANSLATION_TIMEOUT_MS,
    // Lower than the analysis call's: a translation is a rewrite of text already
    // given, and a model free to vary reads as a paraphrase of the chapter.
    temperature: 0.1,
  })
  return recordTranslation(chapter, language, answer.model, answer.text, blocks.length)
}
