# Vendored iDevice writers

The files in this directory are vendored copies (TypeScript stripped, plain
ES modules) of the corresponding modules from the sibling
[h5p2elpx](https://github.com/ateeducacion/h5p2elpx) repo. h5p2elpx mirrors
the schemas eXeLearning v4 itself produces, by way of the upstream
legacy import handlers
(`src/shared/import/legacy-handlers/{TrueFalseHandler,MultichoiceHandler,FillHandler}.ts`)
and the spec under `doc/elpx-format/`.

## Source

- Upstream repo: `https://github.com/ateeducacion/h5p2elpx`
- Source paths: `packages/core/src/exe/idevices/*.ts`
- Pinned at commit: `dba754e` (2026-05-24)

## File mapping

| Local file | Upstream source |
| --- | --- |
| `text.js` | `packages/core/src/exe/idevices/text.ts` |
| `trueorfalse.js` | `packages/core/src/exe/idevices/trueorfalse.ts` |
| `form.js` | `packages/core/src/exe/idevices/form.ts` |
| `flipcards.js` | `packages/core/src/exe/idevices/flipcards.ts` |
| `unsupported.js` | `packages/core/src/exe/idevices/unsupported.ts` |
| `i18n/trueorfalse-en.js` | `packages/core/src/exe/idevices/i18n/trueorfalse-en.ts` |
| `../ids.js` | `packages/core/src/exe/ids.ts` |

The h5p2elpx core is intentionally isomorphic (no `node:*` imports), so
porting is mechanical: drop `type` imports / annotations, change `.ts` to
`.js`, keep behaviour identical. Tests covering these shapes live in
h5p2elpx's `packages/core/tests/idevice-shapes.test.ts`.

## Bump procedure

1. Update `h5p2elpx` to the desired commit and verify
   `make ci` is green there.
2. Re-copy each file in the table above, stripping TypeScript syntax.
3. Update the pinned commit hash at the top of this file.
4. Run a sample generation in `elpx-sample-generator` and import the
   resulting `.elpx` into a fresh eXeLearning install to confirm nothing
   broke.

## Why vendoring (vs npm dep or workspace)

`elpx-sample-generator`'s `AGENTS.md` mandates zero npm runtime
dependencies. Vendoring keeps the runtime tree-shaken to exactly these
files, avoids a build step, and keeps the generator self-contained for
GitHub Pages.
