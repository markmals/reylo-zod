# Reylo Zod

Use Workbench for process decisions the human leaves open. Their explicit instructions in this conversation take precedence over all Workbench guidance.

This project follows the Workbench process. Workbench loads from `.workbench`, a gitignored link that `mise install` restores along with Antigravity's copy in `.agents/plugins/workbench/`: when `.workbench` is missing or dangling, the harness loads no Workbench content and tasks that call `workbench` fail, so run `mise install`.

This file holds only what is true of this project. The process itself comes from the Workbench package.

## Purpose and layout

Reylo Zod is a TypeScript package published to npm as `reylo-zod`: a Reylo generator (the `reylo-zod` command, run by `reylo generate`) that writes Zod 4 schemas from Reylo's schema and query descriptors, and the same generator as a library (`generateSchemas`). [`README.md`](README.md) is its front door for users and states the supported scope.

- `src/index.ts` is the public API. Only what it exports, and the command's flags and output, is published contract; every other module in `src/` is internal.
- `src/cli.ts` is the command. It alone touches files, stdin and `.reylo.yaml`; everything it calls is pure and runs on a request object.
- `src/*.test.ts` are Vitest suites beside the code they test. `src/cli.test.ts` runs the command over the JSON-RPC protocol and under the real `reylo generate`.
- `fixtures/<name>/` is a small SQLite project: migrations, queries, and both generators' committed output (`queries.gen.ts` from Reylo, `schemas.gen.ts` from reylo-zod). `types.ts` holds the schemas' types against Reylo's own, and `runtime.test.ts` runs the queries on `node:sqlite` and parses what they return.
- `consumer/` is the notes app as an outside project. `mise run consumer` copies it to a temporary directory, installs the packed tarball with npm, generates its modules with the real Reylo CLI (configured and ad hoc), type-checks it against the published declarations and runs it under Node, through `import` and `require()`.
- `tsdown.config.ts` builds `dist/`; `package.json` describes what npm receives (`exports`, `bin`, `types`, `files`, `sideEffects`, peers, `engines`).
- `knope.toml` and `.github/workflows/` own versions, the changelog, the GitHub release and npm publishing.

## Commands

- `mise run build`, `test`, `lint` and `typecheck` run one tool each; `mise run check` runs them all through the gate.
- `mise run fixtures` regenerates every fixture's modules from its SQL with `src/cli.ts`; `mise run fixtures:check` (part of `check`) fails when a committed module differs from a fresh one. After changing what the generator writes, run `mise run fixtures` and review the diff of each `schemas.gen.ts`.
- `mise run pack` builds and packs `artifacts/package.tgz`, prints its file list and lints it with publint.
- `mise run consumer` checks that tarball in a fresh consumer under the pinned Node; it is part of `check`, and needs the npm registry for Reylo and Zod. `MISE_NODE_VERSION=24.22.3 mise run consumer` runs it on the other supported release line, as CI does.
- `mise run release:publish --dry-run` shows what the release job would publish, without credentials.
- `workbench change-files create --type <major|minor|patch> --summary "<summary>"` records a releasable change.

## Platform rules and preview

- Node and pnpm come from Mise. Add tools as devDependencies and run them from a Mise task, never from `scripts` in `package.json`. A dependency that needs a lifecycle script fails the install until `allowBuilds` in `pnpm-workspace.yaml` allows or denies it; decide deliberately.
- Keep `dist/` ESM-only. Add a CommonJS build only for a named consumer that cannot use `require(esm)`, and verify it in `consumer/`.
- `tsconfig.json` enables `isolatedDeclarations`, so every export needs an explicit type; Oxc generates the declarations from that. Document every export with TSDoc: tsdown copies it into `dist/index.d.ts`, where editors show it.
- A change to anything exported from `src/index.ts` is a public API change. Choose the change-file type by semantic versioning: removing or narrowing an export, a parameter or a type is `major`; adding one is `minor`. While the version is `0.x`, Knope applies `major` as a minor bump and `minor` as a patch bump.
- A new export or entry point is covered in `consumer/index.ts`, so the gate proves it ships. A new entry point also needs a `tsdown.config.ts` entry and an `exports` subpath with `types` listed first.
- The one runtime dependency is `yaml`, which the command uses to read `js.codecs` from `.reylo.yaml`; `src/index.ts` must not reach it. `reylo` and `zod` are peer dependencies: the command runs on the project's Reylo, and the module it writes imports the project's Zod and nothing else. Keep the written module free of any other import.
- The package targets Node 24 and later (`platform: "node"` in `tsdown.config.ts`), since Reylo needs Node 24. Only `src/cli.ts` and `src/config.ts` use Node's APIs.
- The generator protocol is a preview: this release reads Reylo 0.13.x alone (`REYLO_LINE`). Moving to another Reylo line means pinning the new `reylo` in `package.json` (devDependency and peer range) and `consumer/package.json`, updating `REYLO_LINE`, running `mise run fixtures`, and reviewing every type kind, field and JSON Schema keyword the new descriptors carry before accepting them.
- Express a type exactly or refuse it with an `Unsupported` naming the slot. Never widen a schema to `z.any()` or `z.unknown()` to get past a shape the generator does not know; `z.unknown()` is for Reylo's own `unknown` type alone.
- The written module is deterministic: sort by code unit, never by locale, and put nothing machine-specific (paths outside the project, SQLite or Reylo versions, dates) into it.
- Before accepting a change, run `mise run check`; for changes to packaging or Node-facing behavior also run `mise run consumer` under Node 24. Review `mise run pack`'s file list: it is exactly what npm will publish.
- License only once public. While the repository is private it carries no license: no `LICENSE` file and no license metadata. The change that makes it public copies `.agents/templates/LICENSE` to `LICENSE` with the year in its copyright line, adds `"license": "MIT"` to `package.json`, and adds a `## License` section to `README.md` reading `MIT. See [LICENSE](LICENSE).` The License job in `.github/workflows/workbench.yml` fails a pull request that gets either side wrong, and the release workflow refuses to publish to npm from a private repository. Never use another license, and never publish while the repository is private.
