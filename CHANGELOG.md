## 0.1.0 (2026-12-28)

### Features

#### Zod 4 schemas from Reylo's SQLite queries and tables

- `reylo-zod` command for `reylo generate`, configured or after `--`
- Params, Row and Result schemas per query, matching Reylo's runtime
- Select, Insert and Update schemas per table; Select per view
- Strict objects; nullable parameters left out bind NULL
- BLOBs as Uint8Array, or base64 with `js.codecs.bytes: string`
- Scoped runs keep schemas of queries outside the scope
- Refuses types, keywords and names it cannot express, listing each
- `generateSchemas` for generator scripts of your own
- Reylo 0.13, SQLite only; Zod 4.3 or later; Node 24 or later
