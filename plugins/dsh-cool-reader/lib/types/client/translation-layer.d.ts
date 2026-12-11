/**
 * The paragraph a translation is drawn under, in `both` mode.
 *
 * The reading page is assigned with `dangerouslySetInnerHTML`, so a translation
 * cannot be rendered by React into the middle of it — the chapter is one string
 * and React owns the subtree only as that string. This module places the
 * translation beside the paragraph it belongs to instead, as a sibling element
 * inserted straight into the page's DOM.
 *
 * That is safe for the same reason the highlight layer is: the marks are painted
 * with the CSS Custom Highlight API over ranges, and a sibling inserted *after* a
 * paragraph changes no range that was already built. The offset map is built from
 * the original markup before this runs and is keyed on the chapter, so the
 * inserted text is not mapped and cannot become a note's anchor either — the
 * selection reader refuses anything inside `data-cr-translation` for that reason.
 *
 * Pairing is by index: block `i` of the chapter's text and block `i` of the
 * translation are the same paragraph, and both halves derive their block lists
 * from the same string. A block whose translation is empty is skipped rather
 * than drawn as an empty paragraph, which is what a model returning a blank line
 * for a heading would otherwise leave on the page.
 */
import { type TextMap } from './text-map.js';
/**
 * Replace each block's characters with its translation, in place.
 *
 * This is what `only` mode draws: the chapter keeps its own markup — images,
 * figures, captions, rules, links, ruby — and only the words change. The
 * alternative, rebuilding the page from the translated strings, is what used to
 * lose every illustration: a picture contributes no characters to
 * `Chapter.text`, so a chapter rebuilt block by block has no block to put the
 * picture on and drops it.
 *
 * Only **text nodes** are written, never `textContent` on an element: assigning
 * the latter to a `<figure>` would delete the `<img>` inside it. A block whose
 * range touches no text node is an image-only block, and stays exactly as the
 * book drew it.
 *
 * @param page - the element holding the chapter's markup.
 * @param map - that chapter's offset map, built from the pristine markup.
 * @param texts - one translated block per block of `Chapter.text`.
 * @returns the undo that puts the chapter's own words back.
 */
export declare function replaceBlockTexts(page: HTMLElement, map: TextMap, texts: readonly string[]): () => void;
/**
 * Draw one chapter's translations beside its paragraphs./**
 * Draw one chapter's translations beside its paragraphs.
 *
 * @param page - the element holding the chapter's markup.
 * @param map - that chapter's offset map, built from the markup before this ran.
 * @param texts - one translated block per block of `Chapter.text`.
 * @returns the cleanup that removes everything this call inserted.
 */
export declare function insertTranslations(page: HTMLElement, map: TextMap, texts: readonly string[]): () => void;
//# sourceMappingURL=translation-layer.d.ts.map