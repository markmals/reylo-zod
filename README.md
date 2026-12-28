# Reylo Zod

Replace this paragraph: say in one or two sentences what Reylo Zod does and who it is for. [`VISION.md`](VISION.md) carries the long answer; this file is the front door.

## Use it

```sh
npm install reylo-zod
```

```ts
import { formatDuration, parseDuration } from "reylo-zod";

parseDuration("1h 30m"); // 5_400_000
formatDuration(90_061_001); // "1d 1h 1m 1s 1ms"
```

Reylo Zod is an ES module with TypeScript declarations and no runtime dependencies. Every release is tested from its packed tarball on Node 22, 24 and 26, through `import` and through `require()` from CommonJS (Node 22.12 or later). It uses no runtime-specific APIs.

## Develop it

[Mise](https://mise.jdx.dev) installs every tool, including Node and [pnpm](https://pnpm.io), and owns every task.

```sh
mise trust && mise install   # Node, pnpm, hk, dprint, Knope, Workbench, …
mise run setup               # dependencies, Beads, git hooks
mise run check               # the blocking gate CI runs
```

| Command             | Does                                                                                |
| ------------------- | ----------------------------------------------------------------------------------- |
| `mise run test`     | run the Vitest suite once                                                           |
| `mise run build`    | build `dist/` with tsdown: ESM and bundled declarations                             |
| `mise run pack`     | pack `artifacts/package.tgz` exactly as npm will receive it; lint it                |
| `mise run consumer` | install the tarball into a fresh project with npm; type-check and run it under Node |
| `mise run check`    | the gate: tests, the consumer, formatting, lint, types, records                     |
| `mise run fmt`      | format and apply safe lint fixes                                                    |
| `mise run status`   | where the work stands: phase, next action, who acts                                 |
| `mise tasks`        | everything else, with descriptions                                                  |

## Layout

| Path                         | Holds                                                                         |
| ---------------------------- | ----------------------------------------------------------------------------- |
| `src/index.ts`               | the public API: everything exported here is the published contract            |
| `src/*.ts`                   | implementation, with `*.test.ts` Vitest suites beside it                      |
| `consumer/`                  | an outside project that imports the packed tarball, as a user would           |
| `tsdown.config.ts`           | the build                                                                     |
| `package.json`               | the published manifest: `exports`, `types`, `files`, `sideEffects`, `engines` |
| `knope.toml`                 | versioning, changelog and release steps                                       |
| `.github/workflows/`         | CI, release preparation, release and npm publishing                           |
| `.env.schema`                | every environment variable the project reads (Varlock)                        |
| `proposals/`, `VISION.md`, … | the Workbench process record                                                  |

## Releasing

Each pull request adds a change file (`workbench change-files create`) or a `Release-Note: none` trailer. On `main`, Knope keeps a release pull request open with the next version and changelog. Merging it runs the gate (`mise run check`, which packs and checks the tarball), publishes that tarball to npm with provenance through [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/), and only then tags `v<version>` and creates the GitHub release. An npm version can never be replaced, while a failed GitHub release can be re-run, so npm goes first. No npm token exists anywhere.

The first release is 0.1.0, whatever its change files say: until a release reaches the repository variable `RELEASE_VERSION` (0.1.0 when unset), the Prepare release workflow uses that variable as the next version. Set it to `1.0.0` to declare a stable release.

Publishing starts once the package exists on npm and its trusted publisher is configured; until then the publish job is skipped and the GitHub release proceeds without it. See [npm publishing setup](#npm-publishing-setup).

### npm publishing setup

Publishing makes the source public, so the repository must be public first, with the license [`AGENTS.md`](AGENTS.md) describes; the release workflow refuses to publish from a private repository. npm can only trust a workflow for a package that already exists, so the first version is published by hand, without provenance:

1. Merge the first release pull request. The release workflow runs the gate, skips the publish job, and creates the GitHub release.
2. Check out the release tag and run `mise run pack`. Then, as an npm account with two-factor authentication, run `mise exec -- npm login` and `mise exec -- npm publish ./artifacts/package.tgz --access public`.
3. On npmjs.com, open the package's **Settings → Trusted publishing**, choose **GitHub Actions**, and enter organization or user `markmals`, repository `reylo-zod`, workflow filename `release.yml`, and no environment. Allow **npm publish**: without it a new trusted publisher only permits staged publishing. The configuration expires unless a publish through it succeeds within two days, so add it shortly before merging the next release pull request.
4. In the GitHub repository's **Settings → Secrets and variables → Actions → Variables**, set `NPM_TRUSTED_PUBLISHING` to `true`.
5. Once a release has published through the workflow, set the package's **Publishing access** to **Require two-factor authentication and disallow tokens**.

Provenance requires a public GitHub repository and a public package, and `repository.url` in `package.json` must name this repository.
