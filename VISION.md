---
title: A Vision for Reylo Zod
updated: 2026-12-27
---

# A Vision for Reylo Zod

## Introduction

Reylo infers the types of SQL queries from a live database, and its TypeScript module types what each query takes and returns. Those types vanish at run time. An app that validates a request body before a query, or checks what a query returned, ends up keeping a Zod copy of each inferred type by hand, and the copy drifts from the SQL. Reylo Zod generates those Zod schemas from the same descriptors Reylo's own generators read, so the SQL stays their single source, and the app's own rules (limits, authentication, API shapes) compose on top instead of living in the same schema.

The project serves TypeScript apps on Reylo, starting with SQLite: Bun or Node servers, Cloudflare D1 and Durable Objects, and any app whose queries live in `.sql` files.

## Goals

- A schema per query and per table that holds exactly the values Reylo's runtime returns and binds, checked against Reylo's own generated types and real SQLite runs.
- Refusal over approximation: a type, field or keyword the generator cannot express stops the run with a message naming where it is.
- Generated modules that import Zod alone and run anywhere Zod runs.
- Structure apart from policy: the generated schemas say what the SQL takes, and the app composes what it allows.

## Minimum viable product

A `reylo-zod` command that `reylo generate` runs on a SQLite project, writing one TypeScript module with each query's parameters, row and result schemas and each table's select, insert and update schemas, which an app can `extend` with its API's validation; proved by a packed install that generates with the real Reylo CLI, type-checks against Reylo's types and validates live query results.

## Design principles

- **Reylo's runtime is the specification.** A schema follows what `.run()` decodes and binds, including its refusals (a BLOB is never a TEXT column's value), never what SQLite could store.
- **Descriptors, never SQL or erased types.** The generator reads only the protocol's descriptors, so it cannot disagree with Reylo about a query's meaning.
- **The preview protocol is pinned.** Each release reads one Reylo line and refuses the others, since a silent shift in a descriptor would produce wrong schemas that still type-check.
- **Deterministic output.** The same descriptors write the same bytes on any machine, so generated files diff cleanly and CI can check them.

## Beyond the minimum

- Postgres, MySQL, SQL Server and ClickHouse, whose descriptors carry dates, decimals, arrays, ranges and codecs the SQLite mapping never meets.
- JSON Schema keywords Reylo might one day carry in descriptors, such as string lengths and numeric bounds.

## Non-goals

- Application limits, authorization or API shapes: they belong to the app or its API description, which compose with these schemas.
- Running queries or wrapping Reylo's query objects: Reylo already runs them, and a validator module must stay free of the engine.
- A general Standard Schema adapter over Reylo's `~standard.query`, which encodes and decodes but does not validate.

## Revision history

| Date       | Change                                                     | Related proposal |
| ---------- | ---------------------------------------------------------- | ---------------- |
| 2026-11-17 | Created this vision.                                       | N/A              |
| 2026-12-27 | Wrote the vision for the SQLite generator, from its brief. | N/A              |
