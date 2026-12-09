/**
 * The dialog that changes what one book is called, who it is by, and what it
 * looks like on the shelf.
 *
 * It is the shell's own `Modal`, so the portal, the mask, the focus trap,
 * Escape and returning focus to the menu row that opened it are the platform's.
 * What this module decides is the three fields, the instant check the fields
 * carry, and the order the Host is asked in.
 *
 * The cover is uploadable without leaving the card: the artwork on the left is
 * a button and a drop target at once, and a picked image is previewed locally
 * before anything is sent. That preview is the reason the draft is drawn through
 * `ClothCover` as well as `BookCover` — a book with no stored cover still has to
 * show the title being typed, and a book whose cover is being replaced has to
 * show the new one immediately.
 *
 * Saving is two requests, and the order is deliberate: the text is written
 * first, then the image. A failed upload therefore leaves the words saved and
 * says so, which is recoverable; the reverse would report "save failed" for a
 * change that had already landed and invite the reader to type it all again.
 */

import { useEffect, useRef, useState, type ReactElement } from 'react'
import { IconImageUp, IconTrash } from '@dsh-cool/icons'
import { Button, Input, Modal } from '@dsh-cool/ui'

import {
  MAX_AUTHOR_CHARS,
  MAX_COVER_BYTES,
  MAX_TITLE_CHARS,
  normalizeAuthor,
  normalizeTitle,
  type BookSummary,
} from '../shared/contract.js'
import type { Translate } from './locales.js'
import { BookCover, ClothCover } from './cover.js'
import { READER_ROOT_CLASS } from './styles.js'
import { editBook, removeBookCover, uploadCover } from './api.js'

/** What the dialog is editing, and what it reports back. */
export interface BookEditorProps {
  t: Translate
  /** The book as the shelf last read it. */
  book: BookSummary
  onClose: () => void
  /** Receives the book as the Host now stores it, so the card can update in place. */
  onSaved: (book: BookSummary) => void
}

/** What the cover area is showing while the dialog is open. */
type DraftCover =
  /** The cover the Host says is in effect. */
  | { kind: 'stored' }
  /**
   * The reader asked to drop the cover in effect.
   *
   * It steps one rung down the ladder rather than emptying the slot: removing an
   * upload reveals the jacket the book came with, and removing that leaves the
   * cloth board. The preview below draws exactly that next state, so the reader
   * sees the fallback before they commit to it.
   */
  | { kind: 'removed' }
  | { kind: 'picked'; file: File; previewUrl: string }

/**
 * Edit one book.
 *
 * @param props - the book, the translator, and the two commands.
 * @returns the modal, which is open for as long as it is mounted.
 */
export function BookEditor({ t, book, onClose, onSaved }: BookEditorProps): ReactElement {
  const [title, setTitle] = useState(book.title)
  const [author, setAuthor] = useState(book.author)
  const [cover, setCover] = useState<DraftCover>({ kind: 'stored' })
  const [busy, setBusy] = useState(false)
  /** The one line above the fields a partial save or a refusal needs. */
  const [problem, setProblem] = useState<string | null>(null)
  /** Whether a dragged file is over the cover frame, which brightens it. */
  const [dragging, setDragging] = useState(false)
  const fileRef = useRef<HTMLInputElement | null>(null)

  // An object URL pins the picked file until it is released, so it is released
  // when the draft is replaced and when the dialog closes — either would leak a
  // full-size image for the life of the page.
  useEffect(() => () => {
    if (cover.kind === 'picked') URL.revokeObjectURL(cover.previewUrl)
  }, [cover])

  const nextTitle = normalizeTitle(title)
  const nextAuthor = normalizeAuthor(author)
  const titleProblem = nextTitle === '' ? t('edit.error.title') : null
  const titleTooLong = [...nextTitle].length > MAX_TITLE_CHARS
  const authorTooLong = [...nextAuthor].length > MAX_AUTHOR_CHARS
  const coverTooLarge = cover.kind === 'picked' && cover.file.size > MAX_COVER_BYTES
  // Only the reader's own upload can be removed. The jacket the book came with
  // is metadata, and a book with neither has nothing to drop: a button that
  // cleared a slot already empty would look like it failed.
  const removable = cover.kind === 'picked' || (cover.kind === 'stored' && book.coverKind === 'uploaded')

  const changed = nextTitle !== book.title
    || nextAuthor !== book.author
    || cover.kind !== 'stored'
  const canSave = !busy
    && !titleProblem
    && !titleTooLong
    && !authorTooLong
    && !coverTooLarge
    && changed

  const pickCover = (file: File | undefined): void => {
    if (file === undefined) return
    setCover({ kind: 'picked', file, previewUrl: URL.createObjectURL(file) })
    setProblem(null)
  }

  const save = async (): Promise<void> => {
    setBusy(true)
    setProblem(null)

    let saved = book
    const text: { title?: string; author?: string } = {}
    if (nextTitle !== book.title) text.title = nextTitle
    if (nextAuthor !== book.author) text.author = nextAuthor
    if (text.title !== undefined || text.author !== undefined) {
      const answer = await editBook(book.id, text)
      if (answer.ok !== true) {
        setBusy(false)
        setProblem(answer.error)
        return
      }
      saved = answer.book
    }

    if (cover.kind === 'picked') {
      const answer = await uploadCover(saved.id, cover.file)
      if (answer.ok !== true) {
        // The words landed; the image did not. Saying so leaves the reader with
        // a card that is already correct and one action that still needs doing.
        setBusy(false)
        setProblem(t('edit.cover.failed').replace('{error}', answer.error))
        onSaved(saved)
        return
      }
      saved = answer.book
    } else if (cover.kind === 'removed' && saved.coverKind !== 'none') {
      const answer = await removeBookCover(saved.id)
      if (answer.ok !== true) {
        setBusy(false)
        setProblem(answer.error)
        return
      }
      saved = answer.book
    }

    setBusy(false)
    onSaved(saved)
    onClose()
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={t('edit.title')}
      description={t('edit.description')}
      closeLabel={t('edit.close')}
      className="dsh-cr-edit-dialog"
      footer={(
        <>
          <Button variant="outline" onClick={onClose} disabled={busy}>{t('edit.cancel')}</Button>
          <Button variant="primary" onClick={() => void save()} disabled={!canSave}>
            {busy ? t('edit.saving') : t('edit.save')}
          </Button>
        </>
      )}
    >
      {/* The dialog is portaled out of the reader's root, so the box the cover
          is drawn in has to carry that root's scope with it. See
          `.dsh-cr-edit-scope` in the stylesheet. */}
      <div className={`${READER_ROOT_CLASS} dsh-cr-edit-scope`}>
        <div className="dsh-cr-edit">
          <div className="dsh-cr-edit-cover">
            <button
              type="button"
              className="dsh-cr-edit-art"
              data-drop={dragging ? '' : undefined}
              onClick={() => fileRef.current?.click()}
              onDragOver={(event) => {
                if (!Array.from(event.dataTransfer.types).includes('Files')) return
                event.preventDefault()
                setDragging(true)
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault()
                setDragging(false)
                pickCover(event.dataTransfer.files[0])
              }}
              aria-label={t('edit.cover.choose')}
            >
              {cover.kind === 'picked' ? (
                // The picked image is drawn by the same box a stored cover uses,
                // so the preview is the card the shelf will show rather than an
                // approximation of it.
                <div className="dsh-cr-cover">
                  <img src={cover.previewUrl} alt="" />
                </div>
              ) : cover.kind === 'removed' ? (
                // What the ladder falls to: the jacket, when an upload is being
                // removed, or the cloth board when the jacket itself is going.
                book.coverKind === 'uploaded' && book.sourceCoverUpdatedAt !== null ? (
                  <BookCover
                    book={book}
                    prefer="source"
                    title={nextTitle === '' ? book.title : nextTitle}
                    author={nextAuthor}
                  />
                ) : (
                  <ClothCover id={book.id} title={nextTitle === '' ? book.title : nextTitle} author={nextAuthor} />
                )
              ) : (
                <BookCover
                  book={book}
                  title={nextTitle === '' ? book.title : nextTitle}
                  author={nextAuthor}
                />
              )}
            </button>
            <div className="dsh-cr-edit-cover-actions">
              <Button
                variant="outline"
                size="sm"
                icon={<IconImageUp size={14} />}
                onClick={() => fileRef.current?.click()}
              >
                {cover.kind === 'stored' && book.coverKind !== 'none' ? t('edit.cover.replace') : t('edit.cover.upload')}
              </Button>
              {removable ? (
                <Button
                  variant="outline"
                  size="sm"
                  icon={<IconTrash size={14} />}
                  onClick={() => {
                    // Dropping a pick cancels it; dropping a stored upload steps
                    // down to whatever is underneath. The two are different
                    // changes, so they are different transitions rather than one
                    // "removed" state the save has to disambiguate.
                    setCover(cover.kind === 'picked' ? { kind: 'stored' } : { kind: 'removed' })
                    setProblem(null)
                  }}
                >
                  {t('edit.cover.remove')}
                </Button>
              ) : null}
            </div>
          </div>

          <div className="dsh-cr-edit-fields">
            {problem === null ? null : <p className="dsh-cr-edit-problem" role="alert">{problem}</p>}

            <label className="dsh-cr-edit-label" htmlFor="dsh-cr-edit-title">{t('edit.field.title')}</label>
            <Input
              id="dsh-cr-edit-title"
              className="dsh-cr-edit-input"
              value={title}
              modalAutofocus
              spellCheck={false}
              autoComplete="off"
              maxLength={MAX_TITLE_CHARS}
              onChange={(event) => setTitle(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && canSave) {
                  event.preventDefault()
                  void save()
                }
              }}
            />
            {titleProblem === null && !titleTooLong ? null : (
              <p className="dsh-cr-edit-hint" role="alert">
                {titleProblem ?? t('edit.error.titleLong').replace('{max}', String(MAX_TITLE_CHARS))}
              </p>
            )}

            <label className="dsh-cr-edit-label" htmlFor="dsh-cr-edit-author">{t('edit.field.author')}</label>
            <Input
              id="dsh-cr-edit-author"
              className="dsh-cr-edit-input"
              value={author}
              spellCheck={false}
              autoComplete="off"
              maxLength={MAX_AUTHOR_CHARS}
              onChange={(event) => setAuthor(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && canSave) {
                  event.preventDefault()
                  void save()
                }
              }}
            />
            {authorTooLong ? (
              <p className="dsh-cr-edit-hint" role="alert">
                {t('edit.error.authorLong').replace('{max}', String(MAX_AUTHOR_CHARS))}
              </p>
            ) : null}

            {coverTooLarge ? (
              <p className="dsh-cr-edit-hint" role="alert">
                {t('edit.error.coverLarge').replace('{max}', String(Math.round(MAX_COVER_BYTES / 1024 / 1024)))}
              </p>
            ) : null}
          </div>
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg,image/gif,image/webp,image/bmp"
          hidden
          onChange={(event) => {
            pickCover(event.target.files?.[0])
            // Clearing the value lets the same file be picked again after a
            // refusal the reader has since fixed.
            event.target.value = ''
          }}
        />
      </div>
    </Modal>
  )
}
