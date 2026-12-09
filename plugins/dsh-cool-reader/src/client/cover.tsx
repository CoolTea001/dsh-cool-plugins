/**
 * How one book's cover is drawn, wherever it is drawn.
 *
 * Two shapes, one component: the artwork the book stored, or — when it stored
 * none — a bound cloth board with the title set as type. The card, the reading
 * view's head and the editor's preview all need the same answer, and the editor
 * needs it for a title the reader is still typing, so the board is driven by the
 * values it is given rather than by what is on disk.
 */

import type { ReactElement, ReactNode } from 'react'

import { coverUrl } from './api.js'
import type { BookSummary } from './api.js'

/**
 * The colours a book with no artwork can be bound in.
 *
 * These are hexes rather than `--dsw-*` tokens, and the difference is the
 * category: a binding is per-book data — it belongs to this book the way its
 * title does — while a token is a decision the appearance makes. Mixing each
 * one into `--dsw-alias-bg-module-platform` in the stylesheet is what makes the
 * board follow a light/dark switch; the hue itself must not, or the same book
 * would be rebound every time the theme changed.
 *
 * A curated set rather than a hue wheel: at the low saturation a cover needs,
 * generated hues walk through muddy olive and grey-red pairs that look like
 * mistakes. The six hues the shell's static palette offers are all vivid, and
 * at a cover's mix they washed out to near-white — measured on a shelf, they
 * were indistinguishable from the empty state. Eight muted tones read as cloth,
 * and every one was picked to sit under a theme-token mix.
 *
 * The order is the shelf's, not a rainbow's: adjacent entries are separated in
 * both hue and lightness, so two books that hash to neighbouring entries still
 * tell apart.
 */
const COVER_CLOTHS = [
  '#3f5b76', // slate blue
  '#47695c', // bottle green
  '#8a5348', // brick
  '#96703f', // ochre
  '#6f6478', // plum
  '#4d6a70', // teal grey
  '#7d8163', // moss
  '#545a66', // graphite
] as const

/**
 * Pick a book's cloth from its id.
 *
 * A hash rather than a position: the shelf re-sorts as books are imported and
 * removed, and a colour keyed to the index would change on an unrelated import.
 * The id is the content hash, so one book keeps its binding for life — and a
 * reader renaming it does not re-bind it, which is the point.
 *
 * @param id - the book's stable id.
 * @returns one entry of {@link COVER_CLOTHS}.
 */
export function clothOf(id: string): string {
  let hash = 0
  for (const char of id) hash = (hash * 31 + char.codePointAt(0)!) >>> 0
  return COVER_CLOTHS[hash % COVER_CLOTHS.length]
}

/**
 * Draw one book's cover from the summary the Host returned.
 *
 * The precedence — the reader's upload, then the book's own jacket, then the
 * cloth board — is the Host's answer in `coverKind`, not a decision taken here.
 * The page draws whichever image that says, and draws the board only when the
 * answer is that there is none to draw.
 *
 * @param props.book - the book, whose cover kind and version address its image.
 * @param props.badge - an overlay drawn on the artwork, such as the progress
 *   capsule.
 * @param props.title - overrides the book's title, for a draft being edited.
 * @param props.author - overrides the book's byline, for the same reason.
 * @param props.prefer - asks for a slot other than the one in effect; the
 *   editor uses it to preview the jacket a removal would fall back to.
 * @returns the artwork, or the cloth board when there is none to draw.
 */
export function BookCover(props: {
  book: BookSummary
  badge?: ReactNode
  title?: string
  author?: string
  prefer?: 'source'
}): ReactElement {
  const { book, badge = null, title, author, prefer } = props
  const source = coverUrl(book, prefer)
  if (source !== null) {
    return (
      <div className="dsh-cr-cover">
        <img src={source} alt="" loading="lazy" />
        {badge}
      </div>
    )
  }
  return (
    <ClothCover
      id={book.id}
      title={title ?? book.title}
      author={author ?? book.author}
      badge={badge}
    />
  )
}

/**
 * The cover drawn for a book with no artwork: a bound cloth board.
 *
 * Everything inside is decorative — the card's own title below already names
 * the book — so the block is hidden from assistive technology and the byline is
 * dropped rather than announced twice.
 *
 * @param props.id - the book's id, which picks the cloth.
 * @param props.title - the title set on the board.
 * @param props.author - the byline; omitted when empty.
 * @param props.badge - an overlay drawn on the board.
 */
export function ClothCover(props: {
  id: string
  title: string
  author: string
  badge?: ReactNode
}): ReactElement {
  const { id, title, author, badge = null } = props
  const byline = author.trim()
  return (
    <div
      className="dsh-cr-cover"
      data-fallback=""
      style={{ '--dsh-cr-cloth': clothOf(id) } as React.CSSProperties}
    >
      <div className="dsh-cr-cover-body" aria-hidden="true">
        <span className="dsh-cr-cover-title">{title}</span>
        {byline === '' ? null : (
          <>
            <span className="dsh-cr-cover-rule" />
            <span className="dsh-cr-cover-author" title={byline}>{byline}</span>
          </>
        )}
      </div>
      {badge}
    </div>
  )
}
