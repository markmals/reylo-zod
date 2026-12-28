# Reylo Zod

This project follows the Workbench process. Workbench loads from `.workbench`, a gitignored link that `mise install` restores: when `.workbench` is missing or dangling, the harness loads no Workbench content and tasks that call `workbench` fail, so run `mise install`.

This file holds only what is true of this project. The process itself comes from the Workbench package.

## Purpose and layout

Reylo Zod is a TypeScript library published to npm as `reylo-zod`: an ES module with bundled declarations and no runtime dependencies. [`README.md`](README.md) is its front door for users.

- `src/index.ts` is the public API. Only what it exports is published contract; every other module in `src/` is internal.
- `src/*.test.ts` are Vitest suites beside the code they test.
- `consumer/` is an outside project. `mise run consumer` copies it to a temporary directory, installs the packed tarball with npm, type-checks it against the published declarations and runs it under Node, through `import` and `require()`.
- `tsdown.config.ts` builds `dist/`; `package.json` describes what npm receives (`exports`, `types`, `files`, `sideEffects`, `engines`).
- `knope.toml` and `.github/workflows/` own versions, the changelog, the GitHub release and npm publishing.

## Commands

- `mise run build`, `test`, `lint` and `typecheck` run one tool each; `mise run check` runs them all through the gate.
- `mise run pack` builds and packs `artifacts/package.tgz`, prints its file list and lints it with publint.
- `mise run consumer` checks that tarball in a fresh consumer under the pinned Node; it is part of `check`. `MISE_NODE_VERSION=22.23.5 mise run consumer` runs it on another supported release line, as CI does for Node 22 and 24.
- `mise run release:publish --dry-run` shows what the release job would publish, without credentials.
- `workbench change-files create --type <major|minor|patch> --summary "<summary>"` records a releasable change.

## Platform rules and preview

- Node and pnpm come from Mise. Add tools as devDependencies and run them from a Mise task, never from `scripts` in `package.json`. A dependency that needs a lifecycle script fails the install until `allowBuilds` in `pnpm-workspace.yaml` allows or denies it; decide deliberately.
- Keep `dist/` ESM-only. Add a CommonJS build only for a named consumer that cannot use `require(esm)`, and verify it in `consumer/`.
- `tsconfig.json` enables `isolatedDeclarations`, so every export needs an explicit type; Oxc generates the declarations from that. Document every export with TSDoc: tsdown copies it into `dist/index.d.ts`, where editors show it.
- A change to anything exported from `src/index.ts` is a public API change. Choose the change-file type by semantic versioning: removing or narrowing an export, a parameter or a type is `major`; adding one is `minor`. While the version is `0.x`, Knope applies `major` as a minor bump and `minor` as a patch bump.
- A new export or entry point is covered in `consumer/index.ts`, so the gate proves it ships. A new entry point also needs a `tsdown.config.ts` entry and an `exports` subpath with `types` listed first.
- Keep runtime `dependencies` empty unless the library cannot work without one; consumers install every one of them. Never use Node, browser or other host globals in `src/` without changing `platform` in `tsdown.config.ts` and the support claims in `README.md`.
- Before accepting a change, run `mise run check`; for changes to packaging or Node-facing behavior also run `mise run consumer` under Node 22 and 24. Review `mise run pack`'s file list: it is exactly what npm will publish.
- License only once public. While the repository is private it carries no license: no `LICENSE` file and no license metadata. The change that makes it public copies `.agents/templates/LICENSE` to `LICENSE` with the year in its copyright line, adds `"license": "MIT"` to `package.json`, and adds a `## License` section to `README.md` reading `MIT. See [LICENSE](LICENSE).` The License job in `.github/workflows/workbench.yml` fails a pull request that gets either side wrong, and the release workflow refuses to publish to npm from a private repository. Never use another license, and never publish while the repository is private.
