/**
 * Client entry for dsh-cool-reader.
 *
 * Contributes one global panel: a row in `sidebar.panellist` and the page it
 * opens through the layout's root-scoped `main` keyed slot. Both carry the same
 * id, because the sidebar row addresses the main panel by it.
 *
 * This is deliberately **not** a `conversation.view`. A book is not a view of a
 * conversation: it belongs to no session, it outlives every session that opened
 * it, and the same library is reachable from wherever the reader is working. A
 * conversation tab would have put it beside Chat and Trajectory, one click away
 * from being closed with the session, and would have made the reading surface
 * share the transcript's composer and scrolling rules — none of which a library
 * wants.
 *
 * The tab's copy enters through the locale service, which owns the active
 * language and re-renders this entry when it changes: the dictionaries are
 * registered here, the slot entry declares the namespace it reads, and the
 * framework hands the rendered View the `t` seat bound to it.
 */
export declare const name = "dsh-cool-reader/client";
/**
 * The locale service is a required collaborator rather than an optional one:
 * the row and the page are worded entirely from its dictionaries, so a
 * composition without the service could only draw the wrong language.
 */
export declare const inject: string[];
export declare function apply(ctx: any): void;
//# sourceMappingURL=index.d.ts.map