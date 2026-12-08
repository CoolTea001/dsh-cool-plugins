/**
 * Where dsh-cool-reader keeps its data.
 *
 * `$DSH_HOME/cool-reader/books`, the same convention the other cool plugins use,
 * with `DSH_HOME` winning and `~/.dsh` as the fallback. One directory per book,
 * named by its content hash, so two imports of the same bytes cannot disagree
 * about where the book lives.
 */
/** The harness home, resolved the way the rest of DSH resolves it. */
export declare function harnessHome(): string;
/** Root of this plugin's data. */
export declare function dataRoot(): string;
/** The directory holding one subdirectory per book. */
export declare function booksRoot(): string;
/** One book's directory. */
export declare function bookDir(id: string): string;
/** One book's metadata document. */
export declare function metaPath(id: string): string;
/** One chapter's document, named by its zero-padded index. */
export declare function chapterPath(id: string, index: number): string;
/** The directory holding a book's stored images. */
export declare function assetsDir(id: string): string;
/** The cover image's path, when the book has one. */
export declare function coverPath(id: string, extension: string): string;
//# sourceMappingURL=paths.d.ts.map