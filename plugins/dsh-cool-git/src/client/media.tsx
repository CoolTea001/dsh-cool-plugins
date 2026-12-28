/**
 * The diff pane's media view: the before and after versions of one changed path.
 *
 * The bytes are not fetched through the JSON routes — the browser's own image,
 * video, and audio elements own decoding, seeking, and playback — so this file
 * only builds the two raw addresses and draws the state each element cannot
 * tell the page itself: loading, and a decode that failed.
 *
 * A missing side is not an error. A new file has no before picture and a
 * deleted one has no after picture, so the empty card says which of the two it
 * is rather than showing a broken element.
 */

import { useState, type ReactElement } from 'react'
import { ImageLightbox } from '@dsh-cool/ui'
import type { MediaKind, MediaSide, MediaUrlRequest, MediaVersion } from '../shared/media.js'
import { mediaUrl } from '../shared/media.js'
import type { Translate } from './locales.js'

/** The translate seat and the media address one side of the view draws. */
interface MediaBodyProps {
  readonly t: Translate
  readonly kind: MediaKind
  readonly src: string
  readonly alt: string
}

/**
 * One media element, with the loading and failure states its own callbacks give.
 *
 * A failed element is replaced by the failure line rather than left in place:
 * a broken `<img>` paints its alt text, which repeats the path under a caption
 * that already carries it. Retrying changes the address because an element
 * caches by URL, and the raw route ignores the extra `retry` parameter.
 *
 * @param props - the media kind, the raw address, its accessible name, and the page's copy.
 * @returns the body of one before/after card.
 */
function MediaBody({ t, kind, src, alt }: MediaBodyProps): ReactElement {
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading')
  const [attempt, setAttempt] = useState(0)
  const [open, setOpen] = useState(false)
  const address = attempt === 0 ? src : `${src}${src.includes('?') ? '&' : '?'}retry=${attempt}`

  const retry = (): void => {
    setState('loading')
    setAttempt(count => count + 1)
  }

  let element: ReactElement
  if (kind === 'image') {
    element = (
      <button
        type="button"
        className="dsh-cg-media-open"
        title={t('media.imageOpen')}
        aria-label={t('media.imageOpen')}
        onClick={() => setOpen(true)}
      >
        <img
          className="dsh-cg-media-img"
          src={address}
          alt={alt}
          decoding="async"
          onLoad={() => setState('ready')}
          onError={() => setState('failed')}
        />
      </button>
    )
  } else if (kind === 'video') {
    element = (
      <video
        className="dsh-cg-media-video"
        src={address}
        controls
        preload="metadata"
        onLoadedMetadata={() => setState('ready')}
        onError={() => setState('failed')}
      />
    )
  } else {
    element = (
      <audio
        className="dsh-cg-media-audio"
        src={address}
        controls
        preload="metadata"
        onLoadedMetadata={() => setState('ready')}
        onError={() => setState('failed')}
      />
    )
  }

  return (
    <div className="dsh-cg-media-body" data-state={state} data-kind={kind}>
      {state === 'failed' ? (
        <div className="dsh-cg-media-failed" role="alert">
          <span>{t('media.failed')}</span>
          <button type="button" className="dsh-cg-media-retry" onClick={retry}>
            {t('media.retry')}
          </button>
        </div>
      ) : (
        <>
          {element}
          {state === 'loading' ? (
            <div className="dsh-cg-media-status" role="status">{t('media.loading')}</div>
          ) : null}
        </>
      )}
      {open ? (
        <ImageLightbox
          src={address}
          alt={alt}
          labels={{ dialog: alt, close: t('media.imageClose') }}
          onClose={() => setOpen(false)}
        />
      ) : null}
    </div>
  )
}

/** How one side of the comparison is built by its owner. */
export interface MediaComparisonProps {
  readonly t: Translate
  readonly kind: MediaKind
  /** The changed path, shown in each element's accessible name. */
  readonly path: string
  /** The before version's raw address, or undefined when the file was added. */
  readonly oldSrc?: string
  /** The after version's raw address, or undefined when the file was deleted. */
  readonly newSrc?: string
}

/**
 * Draw the before and after versions of one changed media path.
 *
 * @param props - the kind, the addresses of the sides that exist, and the page's copy.
 * @returns the comparison.
 */
export function MediaComparison({ t, kind, path, oldSrc, newSrc }: MediaComparisonProps): ReactElement {
  return (
    <div className="dsh-cg-media" data-kind={kind}>
      <div className="dsh-cg-media-grid">
        <figure className="dsh-cg-media-side" data-side="old">
          <figcaption className="dsh-cg-media-label">{t('media.before')}</figcaption>
          {oldSrc === undefined ? (
            <div className="dsh-cg-media-missing">{t('media.added')}</div>
          ) : (
            <MediaBody t={t} kind={kind} src={oldSrc} alt={`${path} · ${t('media.before')}`} />
          )}
        </figure>
        <figure className="dsh-cg-media-side" data-side="new">
          <figcaption className="dsh-cg-media-label">{t('media.after')}</figcaption>
          {newSrc === undefined ? (
            <div className="dsh-cg-media-missing">{t('media.deleted')}</div>
          ) : (
            <MediaBody t={t} kind={kind} src={newSrc} alt={`${path} · ${t('media.after')}`} />
          )}
        </figure>
      </div>
    </div>
  )
}

/**
 * One side's media address, for the pane that owns the selection.
 *
 * A small wrapper keeps the call sites from having to remember the key spelling
 * of `side`/`which` and lets the session id be omitted when there is none.
 *
 * @param path - the repository-relative path of that version.
 * @param side - the diff side or commit the preview belongs to.
 * @param which - the before or after version.
 * @param extra - the commit hash and cache-busting revision, when they apply.
 * @param sessionId - the session whose repository holds the path, when known.
 * @returns the raw address the element should fetch.
 */
export function mediaAddress(
  path: string,
  side: MediaSide,
  which: MediaVersion,
  extra: { readonly hash?: string; readonly rev?: number },
  sessionId: string | undefined,
): string {
  const request: MediaUrlRequest = {
    path,
    side,
    which,
    ...(extra.hash === undefined ? {} : { hash: extra.hash }),
    ...(extra.rev === undefined ? {} : { rev: extra.rev }),
  }
  return mediaUrl(request, sessionId)
}
