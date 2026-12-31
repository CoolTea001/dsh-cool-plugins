/**
 * The archive-then-purge deletion flow shared by the Session menu and the
 * Settings list.
 *
 * DSH's hard delete has no restore path, but archive is a durable reversible
 * state. A delete therefore archives first, keeps the queued Session hidden for
 * an undo window, and only asks the Host to remove artifacts once the window
 * closes. Undo unarchives (and re-pins) the queued Sessions; a Session the user
 * restored during the window is left alone at purge time.
 *
 * The queue lives outside React because the menu unmounts on click and the
 * Settings panel can close while a timer is still running.
 */
import type { DeleteManyPayload, Failure } from '../shared/contract.js';
import type { ArchiveResult } from './archive.js';
/**
 * Full-opacity hold of the undo Toast; a new delete restarts it. Matches the
 * Workspace's own archive notice so the two feedbacks stay on screen equally long.
 */
export declare const UNDO_TOAST_HOLD_MS = 6000;
/**
 * The shell Toast fades for 1000ms after its hold; the undo window closes once
 * the message has fully disappeared and the queued Sessions are purged.
 */
export declare const UNDO_WINDOW_MS: number;
/** One Session's state at the moment its delete was requested. */
export interface DeleteFlowTarget {
    readonly id: string;
    /** Whether the Session was already archived before this delete. */
    readonly archived: boolean;
    /** Whether the Session was pinned before the archive dropped the pin. */
    readonly pinned: boolean;
}
/** A failure the Toast reports after the undo window has closed. */
type NoticeInput = {
    readonly kind: 'purge-failed';
    readonly count: number;
    readonly failure?: Failure;
    readonly error?: string;
} | {
    readonly kind: 'undo-failed';
    readonly count: number;
    readonly error?: string;
};
export type DeleteFlowNotice = NoticeInput & {
    readonly id: number;
};
/** The flow's observable state. */
export interface DeleteFlowState {
    /** Sessions archived and waiting for the undo window to close. */
    readonly pending: readonly DeleteFlowTarget[];
    /** Sessions whose purge request is in flight. */
    readonly purging: readonly string[];
    /** Sessions whose deletion request (archive step) is in flight. */
    readonly working: readonly string[];
    /** Sessions removed during this client lifetime, kept hidden until the catalog catches up. */
    readonly removed: readonly string[];
    readonly notice: DeleteFlowNotice | null;
}
/** The services and callbacks the flow borrows from the client entry. */
export interface DeleteFlowAdapters {
    readonly locate: (sessionId: string) => DeleteFlowTarget | undefined;
    readonly archive: (sessionId: string) => Promise<ArchiveResult>;
    readonly unarchive: (sessionId: string) => Promise<void>;
    readonly pin: (sessionId: string) => Promise<void>;
    readonly deleteMany: (sessionIds: readonly string[]) => Promise<DeleteManyPayload>;
    readonly isArchived: (sessionId: string) => boolean;
    readonly onPurged: (sessionId: string) => void;
    readonly onRestored: () => void;
    readonly onNeedsConfirm: (sessionId: string) => void;
}
/**
 * Subscribe the flow to the client's services.
 *
 * @param next - service adapters resolved from the client context.
 */
export declare function configureDeleteFlow(next: DeleteFlowAdapters): void;
/** Drop the timer and state when the plugin is disposed. */
export declare function disposeDeleteFlow(): void;
/** The current snapshot, for `useSyncExternalStore`. */
export declare function deleteFlowSnapshot(): DeleteFlowState;
/** Subscribe to flow changes. */
export declare function subscribeDeleteFlow(listener: () => void): () => void;
/** React binding for the flow's state. */
export declare function useDeleteFlow(): DeleteFlowState;
/**
 * Mark a Session removed outside this flow (batch delete or the fallback
 * confirmation) so the Settings list hides it before the catalog refresh lands.
 *
 * @param sessionId - the Session whose artifacts were removed.
 */
export declare function noteSessionRemoved(sessionId: string): void;
/**
 * Request an undoable delete: archive first, then queue the Session for the
 * deferred purge. A Session with running work falls back to the confirmation
 * dialog, where stopping that work is an explicit choice.
 *
 * @param sessionId - the Session to delete.
 */
export declare function requestSessionDelete(sessionId: string): Promise<void>;
/** Cancel the pending purge and restore every queued Session to its prior state. */
export declare function undoPendingDeletes(): Promise<void>;
/** Dismiss one failure notice if it is still the visible one. */
export declare function dismissDeleteNotice(id: number): void;
export {};
//# sourceMappingURL=delete-flow.d.ts.map