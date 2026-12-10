/**
 * Drawing the marks a reader has made on a chapter.
 *
 * The marks are painted with the CSS Custom Highlight API: a `Range` per note,
 * grouped into one `Highlight` per kind, registered under a name and styled from
 * `styles.ts` through `::highlight()`. Nothing is inserted into the chapter's
 * markup.
 *
 * That is the whole point of using it here. The chapter is assigned with
 * `dangerouslySetInnerHTML` and its offsets are the ones the notes were stored
 * against; wrapping passages in `<mark>` elements would rewrite the DOM the
 * offsets were measured on, so adding a note could move the passage it was
 * added to. Highlights sit beside the text instead of inside it, and the
 * offsets stay valid for as long as the chapter does.
 *
 * The three kinds are told apart by the *shape* of the mark: a line under the
 * passage, a wavy line under it, and a wash behind it. `::highlight()` resolves
 * a deliberately small set of properties, and the line colours come from a
 * variable the page sets, because the reading surface is transparent so a theme
 * wallpaper shows through.
 */

import type { NoteView } from './api.js'
import { rangeOfOffsets, type TextMap } from './text-map.js'

/**
 * The registry names one `::highlight()` rule is written for.
 *
 * They are stable strings rather than generated ones: the stylesheet is a
 * constant, so a name that changed per chapter would need a rule per chapter.
 */
const HIGHLIGHT_NAME: Readonly<Record<NoteView['kind'], string>> = {
  underline: 'dsh-cr-underline',
  wavy: 'dsh-cr-wavy',
  highlight: 'dsh-cr-highlight',
}

/** The kinds, in the order the registry is written. */
const KINDS: readonly NoteView['kind'][] = ['underline', 'wavy', 'highlight']

/** Whether this browser can paint a range without wrapping it. */
export function canHighlight(): boolean {
  return typeof CSS !== 'undefined' && CSS.highlights !== undefined && typeof Highlight === 'function'
}

/**
 * Paint one chapter's notes.
 *
 * Every name is cleared first, including the ones no note of this chapter uses:
 * the registry is document-wide, so a chapter that had marks and is replaced by
 * one that does not would otherwise keep drawing the old shapes over the new
 * text by whatever ranges survived.
 *
 * A note whose range cannot be rebuilt — its offset fell outside the chapter,
 * which a re-import of different bytes would cause — is skipped rather than
 * approximated. A line drawn over the wrong sentence is worse than no line, and
 * the notes page still lists the note with its quote.
 *
 * @param map - the chapter's offset map.
 * @param notes - the notes of this book; only the ones in this chapter are drawn.
 * @param chapterIndex - the chapter on screen.
 * @returns how many notes could not be placed, so the caller can say so once.
 */
export function paintNotes(map: TextMap, notes: readonly NoteView[], chapterIndex: number): number {
  if (!canHighlight()) return 0
  clearNotes()
  const byKind: Record<string, Range[]> = { underline: [], wavy: [], highlight: [] }
  let missed = 0
  for (const note of notes) {
    if (note.anchor.chapterIndex !== chapterIndex) continue
    const range = rangeOfOffsets(map, note.anchor.start, note.anchor.end)
    if (range === null) {
      missed += 1
      continue
    }
    byKind[note.kind]?.push(range)
  }
  for (const kind of KINDS) {
    const ranges = byKind[kind] ?? []
    if (ranges.length > 0) CSS.highlights.set(HIGHLIGHT_NAME[kind], new Highlight(...ranges))
  }
  return missed
}

/** Remove every mark this module drew. */
export function clearNotes(): void {
  if (!canHighlight()) return
  for (const kind of KINDS) CSS.highlights.delete(HIGHLIGHT_NAME[kind])
}

/**
 * The note under one point of the page, if any.
 *
 * A highlight has no hit target of its own — it is a paint, not an element — so
 * a click is turned back into an offset and looked up in the notes the chapter
 * holds. That is why the caller passes the notes rather than the registry: the
 * answer has to say *which* note, which the registry cannot.
 *
 * @param map - the chapter's offset map.
 * @param notes - the notes of this book.
 * @param chapterIndex - the chapter on screen.
 * @param offset - the character offset the pointer landed on.
 * @returns the note covering that character, or null.
 */
export function noteAtOffset(
  map: TextMap,
  notes: readonly NoteView[],
  chapterIndex: number,
  offset: number,
): NoteView | null {
  if (offset < 0 || offset >= map.text.length) return null
  // The narrowest covering note wins: a thought written about a sentence that
  // already carries a mark belongs to the thought.
  let best: NoteView | null = null
  for (const note of notes) {
    if (note.anchor.chapterIndex !== chapterIndex) continue
    if (offset < note.anchor.start || offset >= note.anchor.end) continue
    if (best === null || note.anchor.end - note.anchor.start < best.anchor.end - best.anchor.start) best = note
  }
  return best
}
