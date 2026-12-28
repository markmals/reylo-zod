# Reylo Zod

reylo-zod is a [Reylo](https://reylo.dev) generator that writes Zod 4 schemas from the types Reylo infers from your SQLite database and `.sql` files: each query's parameters, row and result, and each table's row to select, insert and update. The schemas hold the values Reylo's runtime returns and binds, so you validate API input and query output without keeping a hand-written copy of inferred types. The module it writes imports Zod and nothing else: no engine, database or CLI is needed to parse.

## Use it

```sh
npm install --save-dev reylo-zod reylo@0.13
npm install zod
```

List it under `generators` in `.reylo.yaml`, then run `npx reylo generate`:

```yaml
generators:
    zod: [reylo-zod, --out, src/db/schemas.gen.ts]
```

Or run it once without configuration, on a directory of queries:

```sh
npx reylo generate src/queries -- reylo-zod --out src/db/schemas.gen.ts
```

| Option            | Does                                                                         |
| ----------------- | ---------------------------------------------------------------------------- |
| `--out <file.ts>` | the TypeScript module to write, from the working directory (required)        |
| `--table <name>`  | write schemas for this table or view; repeat for more (default: all of them) |
| `--no-tables`     | write schemas for the queries alone                                          |

A module that would not change is left untouched, so file watchers see nothing.

## What it writes

For `src/queries/get_note.sql`, named as Reylo names its query (`getNote`):

```ts
/** The parameters "src/queries/get_note.sql" takes. */
export const getNoteParams = z.strictObject({
  owner_id: z.string(),
  id: z.string(),
});
/** A row "src/queries/get_note.sql" returns. */
export const getNoteRow = z.strictObject({
  id: z.string(),
  title: z.string(),
  body: z.string(),
  created_at: sqliteNumber,
  updated_at: sqliteNumber,
});
/** What `.run()` returns for "src/queries/get_note.sql": its row, or null when no row matches. */
export const getNoteResult = getNoteRow.nullable();
```

- `<query>Params` is what `.run()` takes. A parameter that takes NULL is `.nullable().exactOptional()`: Reylo binds one left out as NULL, and its own type is `?: T | null`, which `exactOptional` matches under `exactOptionalPropertyTypes`. An explicit `undefined` is refused.
- `<query>Row` is one row, and `<query>Result` is what `.run()` returns: the row (`one`), the row or null (`at_most_one`), an array of rows (`many`), or `z.void()` for a write without `RETURNING`. A missing row is a null result, never a row whose columns are null.
- `<table>Select` is a row as `SELECT *` returns it, generated columns included. `<table>Insert` takes the columns that accept a value: one with a default, or one that takes NULL, may be left out, and the database applies the default. `<table>Update` takes any of them: a column left out keeps its value, and null clears only a column that takes NULL. A view has `Select` alone.

All three table schemas hold the values a query of the column returns, so a row read can be written back. Every object is strict: an unknown key is an error.

### SQLite types

A result column's schema holds what Reylo decodes it into:

| Column or expression                                            | Schema                                                                    |
| --------------------------------------------------------------- | ------------------------------------------------------------------------- |
| a STRICT `INTEGER`, the rowid, `count(*)`, `CAST(… AS INTEGER)` | `z.int()`                                                                 |
| `INTEGER` outside a STRICT table, `REAL`, `FLOAT`, `DOUBLE`     | `sqliteNumber`                                                            |
| `BIGINT`, `INT8`, `UNSIGNED BIG INT`                            | `z.int64()`                                                               |
| `TEXT`, `VARCHAR`, `CHAR`, `CLOB`                               | `z.string()`                                                              |
| `BLOB`                                                          | `sqliteBlob`, a `Uint8Array`; `z.base64()` with `js.codecs.bytes: string` |
| `BOOLEAN`, `BOOL`, a comparison                                 | `z.boolean()`                                                             |
| `NUMERIC`, `DECIMAL`, `DATE` and any other declared type        | `z.union([sqliteNumber, z.string()])`                                     |
| no declared type, `ANY`, `json_extract(…)`                      | `z.unknown()`                                                             |
| a `CASE` or constant of strings, integers or booleans           | `z.enum([…])` or `z.literal(…)`                                           |
| `json_object(…)`, `json_array(…)`, `json_group_object(…)`       | the strict object, tuple or record SQLite builds                          |

`sqliteNumber` is any number SQLite holds: a double, `Infinity` or `-Infinity`. A REAL keeps an infinity, and Reylo returns one, inside built JSON too. SQLite stores NaN as NULL, so no schema takes NaN. Outside a STRICT table, Reylo describes a column as the union of every storage class labeled with its declared type, and refuses at run time a value its declared type does not allow; the schemas follow the declared type, so a TEXT column never validates a `Uint8Array`.

A parameter's schema follows the type Reylo infers from where it stands, and Reylo's binding rules. One compared with or written to an INTEGER column is `z.int()`, and one for a BIGINT takes a bigint too. One Reylo types NUMERIC, as for a BOOLEAN, DATE or NUMERIC column, takes a number, a string or a boolean. A BLOB takes a `Uint8Array`, or base64 text with the codec. `:p::json('{…}')` follows the JSON Schema Reylo describes, where an integer also takes a bigint, and `:p::json` is `z.json()`. `:p::rows(…)` is a readonly array of strict rows and `:p::row(…)` one row, with a member marked `?` or nullable left out as its column's default.

## Compose it with your own validation

The generated schemas describe the SQL: a TEXT PRIMARY KEY without NOT NULL takes NULL, and a title may be blank. Length limits, ownership and authentication belong to your application. Zod's `extend` combines the two; the [consumer](consumer/index.ts) runs these against SQLite:

```ts
import { zId, zNoteCreate, zNotePatch } from "./api/generated/zod.gen"; // Hey API, for example
import * as schemas from "./db/schemas.gen";

// The SQL's parameters, with the API's rules for what a client sends and a stricter id.
const createNote = schemas.createNoteParams.extend({ ...zNoteCreate.shape, id: zId });
const patchNote = schemas.updateNoteParams.extend(zNotePatch.shape);

// A lookup by id narrows the nullable key; a list leaves it nullable, so narrow it yourself.
const listedNote = schemas.listNotesRow.extend({ id: zId });
```

- `zNoteCreate`'s default for the body applies in `createNote` alone. `patchNote`, `updateNoteParams` and every `<table>Update` fill in no defaults, and a table's `Insert` leaves a defaulted column to the database.
- `notesUpdate.parse({})` keeps every column, and `userUpdate.parse({ image: null })` clears one. A query decides for itself: `coalesce(:title::nullable(text), title)` keeps the title for a parameter left out and for null alike, since Reylo binds both as NULL.

## Scoped runs

`reylo generate src/queries` sends the generator only the queries under that path, marked `scoped`. reylo-zod then rewrites those queries' schemas, keeps the schemas of other query files that still exist, and drops, with a warning, those whose file is gone. Table schemas always come from the full schema. It merges only into a module whose first line it wrote; any other file at `--out` makes it stop and say so.

## When it refuses

reylo-zod writes nothing when it cannot express a request in full, rather than widen a schema to `any`. One run reports every problem, each naming its file and slot, and `reylo generate` exits 1:

```
✗ a/p.sql: column "__proto__": Zod cannot hold a key named "__proto__", whose assignment sets an object's prototype: rename it (a result column with AS) (code -32000)
```

It refuses a request from another Reylo line than 0.13, a database other than SQLite, a type kind or type field Reylo 0.13 does not write for SQLite, a JSON Schema keyword outside those Reylo types or an `anyOf` beside other keywords, two query files or two tables that make one export name, a name Reylo would refuse (`2fa.sql`), and a `js.codecs.bytes` other than `string` or `Uint8Array`.

## Library

The command is `generateSchemas` around Reylo's `defineGenerator`; use it directly in a generator script of your own:

```ts
import { defineGenerator } from "reylo/generator";
import { generateSchemas, ReyloZodError } from "reylo-zod";

await defineGenerator(request => {
    const { source, warnings } = generateSchemas(request, { tables: ["notes"], bytes: "Uint8Array" });
    // write `source` where you want it
    return { files: [], warnings: [...warnings] };
});
```

| Export                               | Is                                                                                                         |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| `generateSchemas(request, options?)` | the module's source and its warnings; throws `ReyloZodError`                                               |
| `GenerateOptions`                    | `bytes` (`"Uint8Array"` or `"string"`), `tables` (names; `[]` for none), `previous` (a scoped run's merge) |
| `ReyloZodError`                      | an `Error` whose `problems` lists every problem of the run                                                 |
| `REYLO_LINE`                         | `"0.13"`, the Reylo line whose generator protocol this release reads                                       |

The command also reads `js.codecs.bytes` from `REYLO_CONFIG`, `.reylo.yaml` or `.reylo.yml` in the project root, expanding `${VAR}` and `${VAR:-fallback}` as Reylo does; the generator request does not carry it.

## Versions and limits

- Reylo 0.13.x, whose generator protocol is a preview: a request from any other line is refused. `reylo` is a peer dependency, `^0.13.0`.
- Zod 4.3 or later (`exactOptional`), a peer dependency.
- Node 24 or later to generate, as Reylo needs. The generated module runs wherever Zod does.
- SQLite only. Other dialects are refused.
- A JSON Schema cast on a parameter is described to generators with only the keywords Reylo types: `type`, `properties`, `required`, `additionalProperties`, `items`, `prefixItems`, `minItems`, `maxItems`, `enum` and `anyOf` (Reylo turns `oneOf` into `anyOf` and `const` into `enum`, and merges `allOf`). It leaves out checks such as `minLength`, `minimum`, `pattern` and `format`, which `.run()` still applies, so for those keywords the schema takes more than `.run()` does. Add them with `extend`.
- `:p::json` without a schema is `z.json()`, which takes JSON values alone. Reylo's `.run()` also takes an object with `toJSON()`, such as a `Date`, an infinity, which it writes as `9e999`, and a 64-bit bigint.
- Where Reylo's `.run()` takes more than its own TypeScript type, the schema follows the type: a JSON Schema `number` takes no bigint, and an `enum` of numbers takes no bigint equal to one.
- An integer parameter is `z.int()`. Reylo binds a fraction for an uncast INTEGER parameter as a REAL, which then matches nothing.
- A key named `__proto__` is refused, and Zod drops one from a record such as `json_group_object(…)` builds.
- The module is written for apps, without the annotations `isolatedDeclarations` needs.
- Zod's types differ from Reylo's in three places: an empty `json_object()` is `Record<string, never>` (Reylo writes `Record<never, never>`), a JSON value is Zod's JSON type without Reylo's `undefined` members, and a JSON Schema object without `additionalProperties: false` has an index signature. Each parsed value is still one Reylo takes.

## Develop it

[Mise](https://mise.jdx.dev) installs every tool, including Node and [pnpm](https://pnpm.io), and owns every task.

```sh
mise trust && mise install   # Node, pnpm, hk, dprint, Knope, Workbench, …
mise run setup               # dependencies, Beads, git hooks
mise run check               # the blocking gate CI runs
```

| Command                   | Does                                                                                              |
| ------------------------- | ------------------------------------------------------------------------------------------------- |
| `mise run test`           | run the Vitest suites once: `src/`, and each fixture against SQLite                               |
| `mise run typecheck`      | type-check `src/`, then each fixture's schemas against the types Reylo generated for the same SQL |
| `mise run fixtures`       | regenerate each fixture's `queries.gen.ts` (Reylo) and `schemas.gen.ts` (reylo-zod) from its SQL  |
| `mise run fixtures:check` | fail when a fixture's committed modules differ from fresh ones                                    |
| `mise run build`          | build `dist/` with tsdown: ESM and bundled declarations                                           |
| `mise run pack`           | pack `artifacts/package.tgz` exactly as npm will receive it; lint it                              |
| `mise run consumer`       | install the tarball into a fresh project, generate with the real Reylo CLI, type-check and run it |
| `mise run check`          | the gate: tests, fixtures, the consumer, formatting, lint, types, records                         |
| `mise run fmt`            | format and apply safe lint fixes                                                                  |
| `mise run status`         | where the work stands: phase, next action, who acts                                               |
| `mise tasks`              | everything else, with descriptions                                                                |

## Layout

| Path                         | Holds                                                                                          |
| ---------------------------- | ---------------------------------------------------------------------------------------------- |
| `src/index.ts`               | the public API: everything exported here is the published contract                             |
| `src/cli.ts`                 | the `reylo-zod` command: arguments, the project's codec, the module file                       |
| `src/*.ts`                   | the generator, with `*.test.ts` Vitest suites beside it                                        |
| `fixtures/<name>/`           | SQL with both generators' output committed, type assertions and runtime tests over node:sqlite |
| `consumer/`                  | the notes app as an outside project that installs the packed tarball, as a user would          |
| `tsdown.config.ts`           | the build                                                                                      |
| `package.json`               | the published manifest: `exports`, `bin`, `types`, `files`, peers, `engines`                   |
| `knope.toml`                 | versioning, changelog and release steps                                                        |
| `.github/workflows/`         | CI, release preparation, release and npm publishing                                            |
| `.env.schema`                | every environment variable the project reads (Varlock)                                         |
| `proposals/`, `VISION.md`, … | the Workbench process record                                                                   |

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

## License

MIT. See [LICENSE](LICENSE).
