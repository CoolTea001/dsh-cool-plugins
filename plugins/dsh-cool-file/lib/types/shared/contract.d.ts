/**
 * The wire contract both halves of dsh-cool-file agree on.
 *
 * The browser half never sees the Host Cordis context, so every fact about the
 * workspace crosses the same-origin HTTP routes as JSON shaped by the types
 * below. The Host half reads and writes the composed filesystem through its own
 * services and the browser half renders what it answered; nothing here touches
 * Node or the DOM, so the module is bundled into both halves unchanged.
 *
 * Every answer carries `ok`: an `ok: false` result is a normal answer the page
 * draws in its own error state, never a rejected promise. Paths are
 * workspace-relative and `/`-joined everywhere; the absolute workspace root is
 * carried separately so the page can name it without guessing.
 */
/** What one directory entry is, as the listing reports it. */
export type FileEntryType = 'file' | 'directory' | 'other';
/** One direct child of a listed workspace directory. */
export interface FileEntry {
    /** Basename inside the listed directory. */
    readonly name: string;
    /** What the child resolves to. */
    readonly type: FileEntryType;
    /** Byte size, present only for a regular file whose backend reports it. */
    readonly size?: number;
    /**
     * Whether the Host judges this child hidden: a dot-prefixed name by the POSIX
     * convention, or the platform's own hidden mark when it could be read.
     *
     * The judgement is the Host's because only the Host can make it: the listing
     * carries no visibility bit, and a macOS or Windows hidden flag is not part of
     * one. The page therefore filters on this field rather than on the name, and
     * the eye decides whether these rows are drawn.
     */
    readonly hidden?: boolean;
    /**
     * Whether the workspace's own ignore rules leave this child out.
     *
     * The row is still drawn — it is on disk — but drawn one step quieter, the way
     * a repository's own tooling reads it. The rules are Git's, so the answer is
     * Git's; a directory outside any repository, or a host where Git cannot answer,
     * reports none and every row stays at full strength.
     */
    readonly ignored?: boolean;
}
/** `POST /list`: the direct children of one workspace directory. */
export interface ListPayload {
    readonly ok: boolean;
    /** Raw diagnostic text, when the answer failed. */
    readonly error?: string;
    /** The listed directory as a workspace path, empty for the root. */
    readonly path?: string;
    /** Absolute path of the session's workspace root. */
    readonly root?: string;
    /**
     * The workspace's display name: its registry title when the Host can read
     * one, else the root directory's basename. The sidebar's breadcrumb starts
     * here rather than with a generic word, so the page names the project the
     * session actually lives in.
     */
    readonly workspace?: string;
    readonly entries?: readonly FileEntry[];
    /** The Host's entry cap dropped children from `entries`. */
    readonly truncated?: boolean;
    /**
     * Whether the row commands may mutate this workspace at all.
     *
     * The fence is the session's own sandbox policy, the same one the editor's
     * save runs under: a read-only session lists its workspace and refuses every
     * create, rename and delete. The page reads the answer here so a command it
     * cannot complete is drawn disabled instead of failing after the click.
     */
    readonly writable?: boolean;
    /** The native reveal this Host can perform, when it can perform any. */
    readonly desktop?: DesktopFacts;
}
/** One workspace entry a search found. */
export interface SearchMatch {
    /** `/`-joined path relative to the workspace root, never empty. */
    readonly path: string;
    /** What the entry resolves to, as a listing reports it. */
    readonly type: FileEntryType;
}
/** `POST /search`: a workspace-wide search by entry name or relative path. */
export interface SearchPayload {
    readonly ok: boolean;
    /** Raw diagnostic text, when the answer failed. */
    readonly error?: string;
    readonly matches?: readonly SearchMatch[];
    /** The service's result cap dropped matches from `matches`. */
    readonly truncated?: boolean;
    /** The service stopped listing files early, so the scan is partial. */
    readonly incomplete?: boolean;
}
/**
 * The desktop facts the page needs before it offers a native action.
 *
 * A tree row's Reveal is the one command that leaves the browser: it hands a
 * path to Finder, Explorer, or the desktop's file manager. Whether that is
 * possible is a fact about the Host, not the page — a remote workspace has no
 * desktop the path could be shown on, and a Host whose composition has no
 * native opener has nowhere to send it. The listing carries the answer so the
 * page can draw the row disabled rather than offer a command that must fail.
 */
export interface DesktopFacts {
    /** Whether a native file-manager reveal is available on the serving Host. */
    readonly reveal: boolean;
    /**
     * Which file manager the reveal means: Finder on macOS, Explorer on Windows
     * (and WSL), the desktop's own manager on Linux. Absent when none can answer.
     */
    readonly fileManager?: 'finder' | 'explorer' | 'directory';
}
/** `POST /read`: one page of one workspace text file. */
export interface ReadPayload {
    readonly ok: boolean;
    /** Raw diagnostic text, when the answer failed. */
    readonly error?: string;
    /** The file's workspace path. */
    readonly path?: string;
    /** The page's lines joined by `\n`, without a terminator after the last one. */
    readonly text?: string;
    /** How many lines the page holds; `0` when the page lies past the file's last line. */
    readonly lines?: number;
    /** Whether the page includes the file's last line. */
    readonly eof?: boolean;
    /** Byte size of the complete file, when the backend reports it. */
    readonly bytes?: number;
}
/**
 * `POST /text`: the complete raw text of one workspace file.
 *
 * The preview route pages a file and normalizes its last line; the editor needs
 * the bytes exactly as they are on disk, because whatever it gives back is
 * written verbatim. This answer is therefore a second, separate read rather than
 * a wider page: `text` is the whole file (line endings included), `version` is
 * the freshness token a save must carry, and editing a file over the Host's edit
 * cap is refused here instead of being half-loaded. A request whose purpose is
 * `copy` uses the separate, larger copy cap because it never opens an editor.
 */
export interface TextPayload {
    readonly ok: boolean;
    /** Raw diagnostic text, when the answer failed. */
    readonly error?: string;
    /**
     * Machine-readable cause for the failures the page words itself, so its copy
     * follows the active language instead of the Host's English text.
     */
    readonly reason?: 'too-large' | 'not-text' | 'missing';
    /** The file's workspace path. */
    readonly path?: string;
    /** The complete file, decoded as UTF-8, line endings untouched. */
    readonly text?: string;
    /** Byte size of the complete file. */
    readonly bytes?: number;
    /** Opaque freshness token; sent back with a save so a stale write is refused. */
    readonly version?: string;
}
/** `POST /write`: replace one workspace text file with the editor's content. */
export interface SavePayload {
    readonly ok: boolean;
    /** Raw diagnostic text, when the answer failed. */
    readonly error?: string;
    /**
     * Machine-readable cause for the two failures the page words itself, so its
     * copy follows the active language instead of the Host's English text.
     */
    readonly reason?: 'stale' | 'missing';
    /** The file's workspace path. */
    readonly path?: string;
    /** How many lines the saved content holds. */
    readonly lines?: number;
    /** Byte size of the saved content. */
    readonly bytes?: number;
    /** Freshness token after the write, which the next save carries. */
    readonly version?: string;
}
/**
 * The failure vocabulary the four row commands share.
 *
 * The Host answers `ok: false` with a `reason` for every cause the page can
 * phrase itself, so the copy follows the active language rather than the Host's
 * English text. Anything not listed here travels as `error` and is drawn
 * verbatim: it is a diagnosis this page has no better words for.
 */
export type MutationReason = 
/** The path named is outside the workspace, or is not a single name. */
'invalid'
/** Something already holds that name. */
 | 'exists'
/** The path named is no longer there. */
 | 'missing'
/** The session's sandbox policy does not allow writes. */
 | 'read-only'
/** A directory rename or delete that the filesystem service cannot perform. */
 | 'unsupported';
/** The outcome of one row command: what changed, in the page's own vocabulary. */
export interface MutationPayload {
    readonly ok: boolean;
    /** Raw diagnostic text, when the answer failed and the page has no words of its own. */
    readonly error?: string;
    /** The machine-readable cause, for the failures the page words itself. */
    readonly reason?: MutationReason;
    /** The path the command produced, as a workspace path. */
    readonly path?: string;
    /** The name the command produced, for a create. */
    readonly name?: string;
}
/** `POST /reveal`: show one workspace path in the Host desktop's file manager. */
export interface RevealPayload {
    readonly ok: boolean;
    /** Raw diagnostic text, when the answer failed. */
    readonly error?: string;
    /** A cause the page words itself: no desktop can show this path. */
    readonly reason?: 'unavailable';
}
//# sourceMappingURL=contract.d.ts.map