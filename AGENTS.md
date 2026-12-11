# AGENTS.md

## Comment Rules

1. Comment only when necessary. If deleting the comment, or cutting it down to
   one sentence, would not change how the code reads, do not write it.
2. Four cases are worth a comment:
   - The code depends on external behaviour that cannot be inferred from the
     code (third-party libraries, the operating system, the host program).
   - A threshold was measured rather than chosen arbitrarily.
   - An approach was tried and failed — record it, so nobody tries it again.
   - A block of code guards against a specific trap: name the trap, so the
     guard is not deleted as redundant.
3. Do not restate the signature, and do not copy a value another file already
   states — use the constant name or a link.

## Commit & Push Rules

1. Do not run git commit or git push without permission.

## README Rules

1. Do not update the README (`README.md` / `README.zh.md`) without permission, but you may suggest updates.

## Feature Testing Rules

1. Test features by launching the DeepSeek Harness project from Desktop and exercising the web UI with ego lite.

## Icon Rules

1. Use only the icon components exported by `@dsh-cool/icons` from `packages/icons`.
2. Do not add ad-hoc inline SVG or import icons from another library.
3. If a required icon is missing, ask the user to add it to `packages/icons` instead of creating a local substitute.

## Docs Language

1. `.md` files default to English.
2. Add `.zh.md` as a Chinese supplement.
3. `.md` and `.zh.md` must be kept in sync.
