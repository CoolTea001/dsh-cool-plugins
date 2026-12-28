/**
 * Which changed paths the Git tab draws as media rather than as text.
 *
 * Both halves read this table: the page asks it which preview a row earns, and
 * the Host's media route asks it which extensions its raw-bytes answer may
 * serve. One list means a path the page previews and a path the server refuses
 * cannot drift apart.
 *
 * A kind is decided by the path's extension alone — before a byte is requested —
 * because the media type is also what the raw response declares. Formats the
 * browser cannot decode (TIFF, for example) are deliberately absent: listing
 * one would offer a reader a pane that can never fill, and would take away the
 * source diff that is the only useful answer for it.
 */

import { ROUTES, type DiffSide } from './contract.js'

/** Whether the preview draws a picture, a video, or an audio player. */
export type MediaKind = 'image' | 'video' | 'audio'

/** Which version of a changed path a media request asks for. */
export type MediaVersion = 'old' | 'new'

/** Which change a media request belongs to: a diff side, or one commit. */
export type MediaSide = DiffSide | 'commit'

/** The MIME type and pane kind one media path earns. */
export interface MediaType {
  readonly kind: MediaKind
  readonly mime: string
}

/**
 * Largest media file the preview will serve, in bytes.
 *
 * The Host refuses to send more of a Git object or worktree file than this, and
 * the page words a failure from the browser's own element; one generous bound
 * keeps a screenshot or a short clip previewable without letting a binary blob
 * take the Host process down.
 */
export const MAX_MEDIA_BYTES = 24 * 1024 * 1024

const IMAGE_TYPES: Readonly<Record<string, string>> = {
  apng: 'image/apng',
  avif: 'image/avif',
  bmp: 'image/bmp',
  gif: 'image/gif',
  ico: 'image/x-icon',
  jpe: 'image/jpeg',
  jpeg: 'image/jpeg',
  jpg: 'image/jpeg',
  png: 'image/png',
  svg: 'image/svg+xml',
  webp: 'image/webp',
}

const VIDEO_TYPES: Readonly<Record<string, string>> = {
  m4v: 'video/mp4',
  mov: 'video/quicktime',
  mp4: 'video/mp4',
  ogv: 'video/ogg',
  webm: 'video/webm',
}

const AUDIO_TYPES: Readonly<Record<string, string>> = {
  aac: 'audio/aac',
  flac: 'audio/flac',
  m4a: 'audio/mp4',
  mp3: 'audio/mpeg',
  oga: 'audio/ogg',
  ogg: 'audio/ogg',
  opus: 'audio/ogg',
  wav: 'audio/wav',
  weba: 'audio/webm',
}

/**
 * The extension of a repository path, lower-cased and without its dot.
 *
 * @param path - a `/`-joined repository path.
 * @returns the final segment's extension, or '' when it has none.
 */
function extensionOf(path: string): string {
  const name = path.slice(path.lastIndexOf('/') + 1).toLowerCase()
  const dot = name.lastIndexOf('.')
  return dot <= 0 ? '' : name.slice(dot + 1)
}

/**
 * The media type one path earns, when it is a media path at all.
 *
 * @param path - a `/`-joined repository path.
 * @returns the kind and MIME type, or undefined for a non-media path.
 */
export function mediaTypeOf(path: string): MediaType | undefined {
  const extension = extensionOf(path)
  const image = IMAGE_TYPES[extension]
  if (image !== undefined) return { kind: 'image', mime: image }
  const video = VIDEO_TYPES[extension]
  if (video !== undefined) return { kind: 'video', mime: video }
  const audio = AUDIO_TYPES[extension]
  if (audio !== undefined) return { kind: 'audio', mime: audio }
  return undefined
}

/** One media URL request: the version, and what it belongs to. */
export interface MediaUrlRequest {
  /** Repository-relative path of the version to read. */
  readonly path: string
  readonly side: MediaSide
  readonly which: MediaVersion
  /** The commit to read, required only for `side: 'commit'`. */
  readonly hash?: string
  /**
   * Cache-busting revision for this URL.
   *
   * The bytes are answered `no-store` because they describe the working tree or
   * the index, which change as the reader stages and edits; a refreshed answer
   * still changes this token so an `<img>` whose `src` did not change re-fetches.
   */
  readonly rev?: number
}

/**
 * The same-origin address of one media version.
 *
 * @param request - the path, side, version, and optional commit and revision.
 * @param sessionId - the session whose repository holds the path, when known.
 * @returns the address the media element should fetch.
 */
export function mediaUrl(request: MediaUrlRequest, sessionId: string | undefined): string {
  const query = new URLSearchParams({
    path: request.path,
    side: request.side,
    which: request.which,
  })
  if (request.hash !== undefined) query.set('hash', request.hash)
  if (request.rev !== undefined) query.set('rev', String(request.rev))
  if (sessionId !== undefined && sessionId !== '') query.set('sessionId', sessionId)
  return `${ROUTES.media}?${query.toString()}`
}
