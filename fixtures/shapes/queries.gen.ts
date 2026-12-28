// Written by `reylo generate:typescript` from queries: edit the queries and run it again, never this file.
import * as reylo from "reylo/module";
import type { Json, JsonInput, Query, QueryColumns } from "reylo";

/**
 * ```sql
 * INSERT INTO orders (person_id, total_cents, status, receipt)
 * VALUES (:person_id, :total_cents, :status, :receipt);
 * ```
 */
export const addOrder = /* @__PURE__ */ reylo.defineSqliteQuery({
  sql: "INSERT INTO orders (person_id, total_cents, status, receipt)\nVALUES (:person_id, :total_cents, :status, :receipt);\n",
  params: ["person_id","total_cents","status","receipt"],
  cardinality: "none",
  text: "INSERT INTO orders (person_id, total_cents, status, receipt)\nVALUES (?, ?, ?, ?);",
  order: ["person_id","total_cents","status","receipt"],
  marks: [[69,70],[72,73],[75,76],[78,79]],
  inputs: {"person_id":{"type":{"kind":"integer","bits":64},"kind":"int","nullable":false},"total_cents":{"type":{"kind":"integer","bits":64},"kind":"int","nullable":false},"status":{"type":{"kind":"string","encoding":"UTF-8","ill_formed":true},"kind":"text","nullable":false},"receipt":{"type":{"kind":"bytes"},"kind":"bytes","nullable":true}},
  columns: [],
  valueChecks: { binary: reylo.binaryCheck, nonFinite: reylo.nonFiniteCheck },
  source: "queries/add_order.sql",
  sqlcommenter: true,
  drivers: [reylo.syncSqliteDriver],
}) as Query<addOrder.Params, addOrder.Row, "none", "sqlite", addOrder.QueryError> & QueryColumns<addOrder.Row> & {
  readonly source: string;
  readonly "~standard": addOrder.StandardQuery;
};
export declare namespace addOrder {
  type Params = { person_id: number; total_cents: number; status: string; receipt?: Uint8Array | null };
  type Row = never;
  type QueryError = import("reylo").SqliteQueryError<{
    "SQLITE_CONSTRAINT": { columns: readonly ["extra"] | readonly ["id"] | readonly ["person_id"] | readonly ["ratio"] | readonly ["receipt"] | readonly ["rowid"] | readonly ["status"] | readonly ["total_cents"]; table: "orders" };
    "SQLITE_CONSTRAINT_DATATYPE": { columns: readonly ["extra"] | readonly ["id"] | readonly ["person_id"] | readonly ["ratio"] | readonly ["receipt"] | readonly ["status"] | readonly ["total_cents"]; table: "orders" };
    "SQLITE_CONSTRAINT_NOTNULL": { columns: readonly ["id"] | readonly ["person_id"] | readonly ["ratio"] | readonly ["status"] | readonly ["total_cents"]; table: "orders" };
    "SQLITE_CONSTRAINT_PRIMARYKEY": { columns: readonly ["id"]; table: "orders" };
    "SQLITE_CONSTRAINT_ROWID": { columns: readonly ["rowid"]; table: "orders" };
  }>;
  interface StandardQuery { readonly query: { readonly columns: readonly [] } }
}

/**
 * ```sql
 * INSERT INTO people :people::rows(name text NOT NULL, email text, handle? text NOT NULL)
 * RETURNING id, name, email, handle;
 * ```
 */
export const addPeople = /* @__PURE__ */ reylo.defineSqliteQuery({
  sql: "INSERT INTO people :people::rows(name text NOT NULL, email text, handle? text NOT NULL)\nRETURNING id, name, email, handle;\n",
  params: ["people","1"],
  cardinality: "many",
  text: "INSERT INTO people (\"name\", \"email\", \"handle\") SELECT \"reylo.e\".value ->> '$.\"name\"', \"reylo.e\".value ->> '$.\"email\"', CASE WHEN json_type(\"reylo.e\".value, '$.\"handle\"') IS NOT NULL THEN \"reylo.e\".value ->> '$.\"handle\"' ELSE ('anon') END FROM json_each(?) AS \"reylo.e\" WHERE true ORDER BY \"reylo.e\".key\nRETURNING id, name, email, handle;",
  order: ["people"],
  marks: [[253,254]],
  inputs: {"people":{"type":{"kind":"array","element":{"type":{"kind":"struct","fields":[{"name":"name","type":{"kind":"string","encoding":"UTF-8","ill_formed":true}},{"name":"email","type":{"kind":"string","encoding":"UTF-8","ill_formed":true},"nullable":true,"optional":true},{"name":"handle","type":{"kind":"string","encoding":"UTF-8","ill_formed":true},"optional":true}]}}},"kind":"unknown[]","members":[{"written":"text"},{"written":"text"},{"written":"text"}],"nullable":false}},
  columns: [["id","int"],["name","text"],["email","text"],["handle","text"]],
  row: (v) => ({ "id": v[0], "name": v[1], "email": v[2], "handle": v[3] }),
  jsonWriter: reylo.jsonWriter,
  source: "queries/add_people.sql",
  sqlcommenter: true,
  checks: reylo.checks,
  drivers: [reylo.syncSqliteDriver],
}) as Query<addPeople.Params, addPeople.Row, "many", "sqlite", addPeople.QueryError> & QueryColumns<addPeople.Row> & {
  readonly source: string;
  readonly "~standard": addPeople.StandardQuery;
};
export declare namespace addPeople {
  type Params = { people: readonly { name: string; email?: string | null; handle?: string }[] };
  type Row = { id: number; name: string; email: string | null; handle: string };
  type QueryError = import("reylo").SqliteQueryError<{
    "SQLITE_CONSTRAINT": { columns: readonly ["active"] | readonly ["created_at"] | readonly ["email"] | readonly ["handle"] | readonly ["id"] | readonly ["name"] | readonly ["rowid"]; table: "people" };
    "SQLITE_CONSTRAINT_NOTNULL": { columns: readonly ["active"] | readonly ["created_at"] | readonly ["handle"] | readonly ["id"] | readonly ["name"]; table: "people" };
    "SQLITE_CONSTRAINT_PRIMARYKEY": { columns: readonly ["id"]; table: "people" };
    "SQLITE_CONSTRAINT_ROWID": { columns: readonly ["rowid"]; table: "people" };
    "SQLITE_CONSTRAINT_UNIQUE": { columns: readonly ["email"]; table: "people" };
  }>;
  interface StandardQuery { readonly query: { readonly columns: readonly [{ readonly name: "id"; decode(value: string | number | bigint | Uint8Array): number }, { readonly name: "name"; decode(value: string | number | bigint | Uint8Array): string }, { readonly name: "email"; decode(value: string | number | bigint | Uint8Array): string }, { readonly name: "handle"; decode(value: string | number | bigint | Uint8Array): string }] } }
}

/**
 * ```sql
 * INSERT INTO people (name, email, nick, github_id, active, score, balance, born, avatar, misc)
 * VALUES (:name, :email, :nick, :github_id, :active, :score, :balance, :born, :avatar, :misc::text)
 * RETURNING id, name, handle, active, created_at, name_upper;
 * ```
 */
export const addPerson = /* @__PURE__ */ reylo.defineSqliteQuery({
  sql: "INSERT INTO people (name, email, nick, github_id, active, score, balance, born, avatar, misc)\nVALUES (:name, :email, :nick, :github_id, :active, :score, :balance, :born, :avatar, :misc::text)\nRETURNING id, name, handle, active, created_at, name_upper;\n",
  params: ["name","email","nick","github_id","active","score","balance","born","avatar","misc"],
  cardinality: "one",
  text: "INSERT INTO people (name, email, nick, github_id, active, score, balance, born, avatar, misc)\nVALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, CAST(? AS TEXT))\nRETURNING id, name, handle, active, created_at, name_upper;",
  order: ["name","email","nick","github_id","active","score","balance","born","avatar","misc"],
  marks: [[102,103],[105,106],[108,109],[111,112],[114,115],[117,118],[120,121],[123,124],[126,127],[134,135]],
  inputs: {"name":{"type":{"kind":"string","encoding":"UTF-8","ill_formed":true},"kind":"text","nullable":false},"email":{"type":{"kind":"string","encoding":"UTF-8","ill_formed":true},"kind":"text","nullable":true},"nick":{"type":{"kind":"string","encoding":"UTF-8","ill_formed":true},"kind":"text","nullable":true},"github_id":{"type":{"kind":"integer","bits":64,"label":"BIGINT"},"kind":"int8","nullable":true},"active":{"type":{"kind":"union","members":[{"kind":"integer","bits":64},{"kind":"float","exponent_bits":11,"mantissa_bits":52,"infinity":true},{"kind":"string","encoding":"UTF-8","ill_formed":true},{"kind":"bytes"}],"label":"NUMERIC"},"kind":"int|float|text","nullable":false},"score":{"type":{"kind":"float","exponent_bits":11,"mantissa_bits":52,"infinity":true},"kind":"float","nullable":true},"balance":{"type":{"kind":"union","members":[{"kind":"integer","bits":64},{"kind":"float","exponent_bits":11,"mantissa_bits":52,"infinity":true},{"kind":"string","encoding":"UTF-8","ill_formed":true},{"kind":"bytes"}],"label":"NUMERIC"},"kind":"int|float|text","nullable":true},"born":{"type":{"kind":"union","members":[{"kind":"integer","bits":64},{"kind":"float","exponent_bits":11,"mantissa_bits":52,"infinity":true},{"kind":"string","encoding":"UTF-8","ill_formed":true},{"kind":"bytes"}],"label":"NUMERIC"},"kind":"int|float|text","nullable":true},"avatar":{"type":{"kind":"bytes"},"kind":"bytes","nullable":true},"misc":{"type":{"kind":"string","encoding":"UTF-8","ill_formed":true},"kind":"text","cast":"text","nullable":false}},
  columns: [["id","int"],["name","text"],["handle","text"],["active","bool"],["created_at","text"],["name_upper","text"]],
  row: (v) => ({ "id": v[0], "name": v[1], "handle": v[2], "active": v[3], "created_at": v[4], "name_upper": v[5] }),
  valueChecks: { binary: reylo.binaryCheck, nonFinite: reylo.nonFiniteCheck },
  source: "queries/add_person.sql",
  sqlcommenter: true,
  checks: reylo.checks,
  drivers: [reylo.syncSqliteDriver],
}) as Query<addPerson.Params, addPerson.Row, "one", "sqlite", addPerson.QueryError> & QueryColumns<addPerson.Row> & {
  readonly source: string;
  readonly "~standard": addPerson.StandardQuery;
};
export declare namespace addPerson {
  type Params = { name: string; email?: string | null; nick?: string | null; github_id?: number | bigint | null; active: number | string | boolean; score?: number | null; balance?: number | string | boolean | null; born?: number | string | boolean | null; avatar?: Uint8Array | null; misc: string };
  type Row = { id: number; name: string; handle: string; active: boolean; created_at: string; name_upper: string | null };
  type QueryError = import("reylo").SqliteQueryError<{
    "SQLITE_CONSTRAINT": { columns: readonly ["active"] | readonly ["created_at"] | readonly ["email"] | readonly ["handle"] | readonly ["id"] | readonly ["name"] | readonly ["rowid"]; table: "people" };
    "SQLITE_CONSTRAINT_NOTNULL": { columns: readonly ["active"] | readonly ["created_at"] | readonly ["handle"] | readonly ["id"] | readonly ["name"]; table: "people" };
    "SQLITE_CONSTRAINT_PRIMARYKEY": { columns: readonly ["id"]; table: "people" };
    "SQLITE_CONSTRAINT_ROWID": { columns: readonly ["rowid"]; table: "people" };
    "SQLITE_CONSTRAINT_UNIQUE": { columns: readonly ["email"]; table: "people" };
  }>;
  interface StandardQuery { readonly query: { readonly columns: readonly [{ readonly name: "id"; decode(value: string | number | bigint | Uint8Array): number }, { readonly name: "name"; decode(value: string | number | bigint | Uint8Array): string }, { readonly name: "handle"; decode(value: string | number | bigint | Uint8Array): string }, { readonly name: "active"; decode(value: string | number | bigint | Uint8Array): boolean }, { readonly name: "created_at"; decode(value: string | number | bigint | Uint8Array): string }, { readonly name: "name_upper"; decode(value: string | number | bigint | Uint8Array): string }] } }
}

/**
 * ```sql
 * SELECT count(*) AS people, max(score) AS best_score, :offset::integer + 1 AS next
 * FROM people;
 * ```
 */
export const countPeople = /* @__PURE__ */ reylo.defineSqliteQuery({
  sql: "SELECT count(*) AS people, max(score) AS best_score, :offset::integer + 1 AS next\nFROM people;\n",
  params: ["offset"],
  cardinality: "one",
  readOnly: true,
  text: "SELECT count(*) AS people, max(score) AS best_score, CAST(? AS INTEGER) + 1 AS next\nFROM people;",
  order: ["offset"],
  marks: [[58,59]],
  inputs: {"offset":{"type":{"kind":"integer","bits":64},"kind":"int","cast":"integer","nullable":false}},
  columns: [["people","int"],["best_score","float"],["next","int"]],
  row: (v) => ({ "people": v[0], "best_score": v[1], "next": v[2] }),
  valueChecks: { nonFinite: reylo.nonFiniteCheck },
  outer: {"end":95},
  source: "queries/count_people.sql",
  sqlcommenter: true,
  checks: reylo.checks,
  drivers: [reylo.syncSqliteDriver],
}) as Query<countPeople.Params, countPeople.Row, "one", "sqlite", countPeople.QueryError> & QueryColumns<countPeople.Row> & {
  readonly source: string;
  readonly "~standard": countPeople.StandardQuery;
};
export declare namespace countPeople {
  type Params = { offset: number };
  type Row = { people: number; best_score: number | null; next: number };
  type QueryError = import("reylo").SqliteQueryError<{}>;
  interface StandardQuery { readonly query: { readonly columns: readonly [{ readonly name: "people"; decode(value: string | number | bigint | Uint8Array): number }, { readonly name: "best_score"; decode(value: string | number | bigint | Uint8Array): number }, { readonly name: "next"; decode(value: string | number | bigint | Uint8Array): number }] } }
}

/**
 * ```sql
 * INSERT INTO notes (id, owner_id, title, body, created_at, updated_at)
 * VALUES (:id, :owner_id, :title, :body, :now::integer, :now::integer)
 * RETURNING id, title, body, created_at, updated_at;
 * ```
 */
export const createNote = /* @__PURE__ */ reylo.defineSqliteQuery({
  sql: "INSERT INTO notes (id, owner_id, title, body, created_at, updated_at)\nVALUES (:id, :owner_id, :title, :body, :now::integer, :now::integer)\nRETURNING id, title, body, created_at, updated_at;\n",
  params: ["id","owner_id","title","body","now"],
  cardinality: "one",
  text: "INSERT INTO notes (id, owner_id, title, body, created_at, updated_at)\nVALUES (?, ?, ?, ?, CAST(? AS INTEGER), CAST(? AS INTEGER))\nRETURNING id, title, body, created_at, updated_at;",
  order: ["id","owner_id","title","body","now","now"],
  marks: [[78,79],[81,82],[84,85],[87,88],[95,96],[115,116]],
  inputs: {"id":{"type":{"kind":"string","encoding":"UTF-8","ill_formed":true},"kind":"text","nullable":true},"owner_id":{"type":{"kind":"integer","bits":64},"kind":"int","nullable":false},"title":{"type":{"kind":"string","encoding":"UTF-8","ill_formed":true},"kind":"text","nullable":false},"body":{"type":{"kind":"string","encoding":"UTF-8","ill_formed":true},"kind":"text","nullable":false},"now":{"type":{"kind":"integer","bits":64},"kind":"int","cast":"integer","nullable":false}},
  columns: [["id","text"],["title","text"],["body","text"],["created_at","int"],["updated_at","int"]],
  row: (v) => ({ "id": v[0], "title": v[1], "body": v[2], "created_at": v[3], "updated_at": v[4] }),
  valueChecks: { nonFinite: reylo.nonFiniteCheck },
  source: "queries/create_note.sql",
  sqlcommenter: true,
  checks: reylo.checks,
  drivers: [reylo.syncSqliteDriver],
}) as Query<createNote.Params, createNote.Row, "one", "sqlite", createNote.QueryError> & QueryColumns<createNote.Row> & {
  readonly source: string;
  readonly "~standard": createNote.StandardQuery;
};
export declare namespace createNote {
  type Params = { id?: string | null; owner_id: number; title: string; body: string; now: number };
  type Row = { id: string | null; title: string; body: string; created_at: number; updated_at: number };
  type QueryError = import("reylo").SqliteQueryError<{
    "SQLITE_CONSTRAINT": { columns: readonly ["body"] | readonly ["created_at"] | readonly ["id"] | readonly ["owner_id"] | readonly ["rowid"] | readonly ["title"] | readonly ["updated_at"]; table: "notes" };
    "SQLITE_CONSTRAINT_NOTNULL": { columns: readonly ["body"] | readonly ["created_at"] | readonly ["id"] | readonly ["owner_id"] | readonly ["title"] | readonly ["updated_at"]; table: "notes" };
    "SQLITE_CONSTRAINT_PRIMARYKEY": { columns: readonly ["id"]; table: "notes" };
    "SQLITE_CONSTRAINT_ROWID": { columns: readonly ["rowid"]; table: "notes" };
  }>;
  interface StandardQuery { readonly query: { readonly columns: readonly [{ readonly name: "id"; decode(value: string | number | bigint | Uint8Array): string }, { readonly name: "title"; decode(value: string | number | bigint | Uint8Array): string }, { readonly name: "body"; decode(value: string | number | bigint | Uint8Array): string }, { readonly name: "created_at"; decode(value: string | number | bigint | Uint8Array): number }, { readonly name: "updated_at"; decode(value: string | number | bigint | Uint8Array): number }] } }
}

/**
 * ```sql
 * DELETE FROM notes
 * WHERE owner_id = :owner_id AND id = :id
 * RETURNING id;
 * ```
 */
export const deleteNote = /* @__PURE__ */ reylo.defineSqliteQuery({
  sql: "DELETE FROM notes\nWHERE owner_id = :owner_id AND id = :id\nRETURNING id;\n",
  params: ["owner_id","id"],
  cardinality: "maybeOne",
  text: "DELETE FROM notes\nWHERE owner_id = ? AND id = ?\nRETURNING id;",
  order: ["owner_id","id"],
  marks: [[35,36],[46,47]],
  inputs: {"owner_id":{"type":{"kind":"integer","bits":64},"kind":"int","nullable":false},"id":{"type":{"kind":"string","encoding":"UTF-8","ill_formed":true},"kind":"text","nullable":false}},
  columns: [["id","text"]],
  row: (v) => ({ "id": v[0] }),
  valueChecks: { nonFinite: reylo.nonFiniteCheck },
  source: "queries/delete_note.sql",
  sqlcommenter: true,
  drivers: [reylo.syncSqliteDriver],
}) as Query<deleteNote.Params, deleteNote.Row, "maybeOne", "sqlite", deleteNote.QueryError> & QueryColumns<deleteNote.Row> & {
  readonly source: string;
  readonly "~standard": deleteNote.StandardQuery;
};
export declare namespace deleteNote {
  type Params = { owner_id: number; id: string };
  type Row = { id: string | null };
  type QueryError = import("reylo").SqliteQueryError<{
    "SQLITE_CONSTRAINT": { columns: readonly ["body"] | readonly ["created_at"] | readonly ["id"] | readonly ["owner_id"] | readonly ["rowid"] | readonly ["title"] | readonly ["updated_at"]; table: "notes" };
    "SQLITE_CONSTRAINT_NOTNULL": { columns: readonly ["body"] | readonly ["created_at"] | readonly ["id"] | readonly ["owner_id"] | readonly ["title"] | readonly ["updated_at"]; table: "notes" };
    "SQLITE_CONSTRAINT_PRIMARYKEY": { columns: readonly ["id"]; table: "notes" };
    "SQLITE_CONSTRAINT_ROWID": { columns: readonly ["rowid"]; table: "notes" };
  }>;
  interface StandardQuery { readonly query: { readonly columns: readonly [{ readonly name: "id"; decode(value: string | number | bigint | Uint8Array): string }] } }
}

/**
 * ```sql
 * SELECT :document::json AS document, :maybe::nullable(json) AS maybe;
 * ```
 */
export const echoJson = /* @__PURE__ */ reylo.defineSqliteQuery({
  sql: "SELECT :document::json AS document, :maybe::nullable(json) AS maybe;\n",
  params: ["document","maybe"],
  cardinality: "one",
  readOnly: true,
  text: "SELECT json(?) AS document, json(?) AS maybe;",
  order: ["document","maybe"],
  marks: [[12,13],[33,34]],
  inputs: {"document":{"type":{"kind":"json"},"kind":"json","cast":"json","nullable":false},"maybe":{"type":{"kind":"json"},"kind":"json","cast":"json","nullable":true}},
  columns: [["document","text"],["maybe","text"]],
  row: (v) => ({ "document": v[0], "maybe": v[1] }),
  jsonWriter: reylo.jsonWriter,
  valueChecks: { nonFinite: reylo.nonFiniteCheck },
  outer: {"end":44},
  source: "queries/echo_json.sql",
  sqlcommenter: true,
  checks: reylo.checks,
  drivers: [reylo.syncSqliteDriver],
}) as Query<echoJson.Params, echoJson.Row, "one", "sqlite", echoJson.QueryError> & QueryColumns<echoJson.Row> & {
  readonly source: string;
  readonly "~standard": echoJson.StandardQuery;
};
export declare namespace echoJson {
  type Params = { document: JsonInput; maybe?: JsonInput };
  type Row = { document: string; maybe: string | null };
  type QueryError = import("reylo").SqliteQueryError<{}>;
  interface StandardQuery { readonly query: { readonly columns: readonly [{ readonly name: "document"; decode(value: string | number | bigint | Uint8Array): string }, { readonly name: "maybe"; decode(value: string | number | bigint | Uint8Array): string }] } }
}

/**
 * ```sql
 * SELECT id
 * FROM people
 * WHERE github_id = :github_id AND balance = :balance AND avatar = :avatar AND active = :active;
 * ```
 */
export const findPeople = /* @__PURE__ */ reylo.defineSqliteQuery({
  sql: "SELECT id\nFROM people\nWHERE github_id = :github_id AND balance = :balance AND avatar = :avatar AND active = :active;\n",
  params: ["github_id","balance","avatar","active"],
  cardinality: "many",
  readOnly: true,
  text: "SELECT id\nFROM people\nWHERE github_id = ? AND balance = ? AND avatar = ? AND active = ?;",
  order: ["github_id","balance","avatar","active"],
  marks: [[40,41],[56,57],[71,72],[86,87]],
  inputs: {"github_id":{"type":{"kind":"integer","bits":64,"label":"BIGINT"},"kind":"int8","nullable":false},"balance":{"type":{"kind":"union","members":[{"kind":"integer","bits":64},{"kind":"float","exponent_bits":11,"mantissa_bits":52,"infinity":true},{"kind":"string","encoding":"UTF-8","ill_formed":true},{"kind":"bytes"}],"label":"NUMERIC"},"kind":"int|float|text","nullable":false},"avatar":{"type":{"kind":"bytes"},"kind":"bytes","nullable":false},"active":{"type":{"kind":"union","members":[{"kind":"integer","bits":64},{"kind":"float","exponent_bits":11,"mantissa_bits":52,"infinity":true},{"kind":"string","encoding":"UTF-8","ill_formed":true},{"kind":"bytes"}],"label":"NUMERIC"},"kind":"int|float|text","nullable":false}},
  columns: [["id","int"]],
  row: (v) => ({ "id": v[0] }),
  valueChecks: { binary: reylo.binaryCheck, nonFinite: reylo.nonFiniteCheck },
  outer: {"end":87},
  source: "queries/find_people.sql",
  sqlcommenter: true,
  drivers: [reylo.syncSqliteDriver],
}) as Query<findPeople.Params, findPeople.Row, "many", "sqlite", findPeople.QueryError> & QueryColumns<findPeople.Row> & {
  readonly source: string;
  readonly "~standard": findPeople.StandardQuery;
};
export declare namespace findPeople {
  type Params = { github_id: number | bigint; balance: number | string | boolean; avatar: Uint8Array; active: number | string | boolean };
  type Row = { id: number };
  type QueryError = import("reylo").SqliteQueryError<{}>;
  interface StandardQuery { readonly query: { readonly columns: readonly [{ readonly name: "id"; decode(value: string | number | bigint | Uint8Array): number }] } }
}

/**
 * ```sql
 * SELECT id, title, body, created_at, updated_at
 * FROM notes
 * WHERE owner_id = :owner_id AND id = :id;
 * ```
 */
export const getNote = /* @__PURE__ */ reylo.defineSqliteQuery({
  sql: "SELECT id, title, body, created_at, updated_at\nFROM notes\nWHERE owner_id = :owner_id AND id = :id;\n",
  params: ["owner_id","id"],
  cardinality: "maybeOne",
  readOnly: true,
  text: "SELECT id, title, body, created_at, updated_at\nFROM notes\nWHERE owner_id = ? AND id = ?;",
  order: ["owner_id","id"],
  marks: [[75,76],[86,87]],
  inputs: {"owner_id":{"type":{"kind":"integer","bits":64},"kind":"int","nullable":false},"id":{"type":{"kind":"string","encoding":"UTF-8","ill_formed":true},"kind":"text","nullable":false}},
  columns: [["id","text"],["title","text"],["body","text"],["created_at","int"],["updated_at","int"]],
  row: (v) => ({ "id": v[0], "title": v[1], "body": v[2], "created_at": v[3], "updated_at": v[4] }),
  valueChecks: { nonFinite: reylo.nonFiniteCheck },
  outer: {"end":87},
  source: "queries/get_note.sql",
  sqlcommenter: true,
  drivers: [reylo.syncSqliteDriver],
}) as Query<getNote.Params, getNote.Row, "maybeOne", "sqlite", getNote.QueryError> & QueryColumns<getNote.Row> & {
  readonly source: string;
  readonly "~standard": getNote.StandardQuery;
};
export declare namespace getNote {
  type Params = { owner_id: number; id: string };
  type Row = { id: string; title: string; body: string; created_at: number; updated_at: number };
  type QueryError = import("reylo").SqliteQueryError<{}>;
  interface StandardQuery { readonly query: { readonly columns: readonly [{ readonly name: "id"; decode(value: string | number | bigint | Uint8Array): string }, { readonly name: "title"; decode(value: string | number | bigint | Uint8Array): string }, { readonly name: "body"; decode(value: string | number | bigint | Uint8Array): string }, { readonly name: "created_at"; decode(value: string | number | bigint | Uint8Array): number }, { readonly name: "updated_at"; decode(value: string | number | bigint | Uint8Array): number }] } }
}

/**
 * ```sql
 * SELECT "value" FROM settings WHERE "key" = 'url';
 * ```
 */
export const getUrlSetting = /* @__PURE__ */ reylo.defineSqliteQuery({
  sql: "SELECT \"value\" FROM settings WHERE \"key\" = 'url';\n",
  params: [],
  cardinality: "maybeOne",
  readOnly: true,
  text: "SELECT \"value\" FROM settings WHERE \"key\" = 'url';",
  order: [],
  marks: [],
  inputs: {},
  columns: [["value","text"]],
  row: (v) => ({ "value": v[0] }),
  outer: {"end":48},
  source: "queries/get_URL_setting.sql",
  sqlcommenter: true,
  drivers: [reylo.syncSqliteDriver],
}) as Query<getUrlSetting.Params, getUrlSetting.Row, "maybeOne", "sqlite", getUrlSetting.QueryError> & QueryColumns<getUrlSetting.Row> & {
  readonly source: string;
  readonly "~standard": getUrlSetting.StandardQuery;
};
export declare namespace getUrlSetting {
  type Params = Record<string, never>;
  type Row = { value: string | null };
  type QueryError = import("reylo").SqliteQueryError<{}>;
  interface StandardQuery { readonly query: { readonly columns: readonly [{ readonly name: "value"; decode(value: string | number | bigint | Uint8Array): string }] } }
}

/**
 * ```sql
 * SELECT json_object() AS empty_object,
 *     json_array() AS empty_array,
 *     json_array(nick, NULL, 1.5) AS mixed,
 *     json_object('document', json('{"a":1}')) AS document,
 *     (SELECT json_group_object(name, id) FROM people) AS ids_by_name
 * FROM people
 * WHERE id = :id;
 * ```
 */
export const jsonDocuments = /* @__PURE__ */ reylo.defineSqliteQuery({
  sql: "SELECT json_object() AS empty_object,\n    json_array() AS empty_array,\n    json_array(nick, NULL, 1.5) AS mixed,\n    json_object('document', json('{\"a\":1}')) AS document,\n    (SELECT json_group_object(name, id) FROM people) AS ids_by_name\nFROM people\nWHERE id = :id;\n",
  params: ["id"],
  cardinality: "maybeOne",
  readOnly: true,
  text: "SELECT json_object() AS empty_object,\n    json_array() AS empty_array,\n    json_array(nick, NULL, 1.5) AS mixed,\n    json_object('document', json('{\"a\":1}')) AS document,\n    (SELECT json_group_object(name, id) FROM people) AS ids_by_name\nFROM people\nWHERE id = ?;",
  order: ["id"],
  marks: [[262,263]],
  inputs: {"id":{"type":{"kind":"integer","bits":64},"kind":"int","nullable":false}},
  columns: [["empty_object","json"],["empty_array","json"],["mixed","json"],["document","json"],["ids_by_name","json"]],
  row: (v) => ({ "empty_object": v[0], "empty_array": v[1], "mixed": v[2], "document": v[3], "ids_by_name": v[4] }),
  nonFinite: [null,null,null,null,{"keys":[],"others":"integer"}],
  jsonNumbers: reylo.jsonNumbers,
  valueChecks: { nonFinite: reylo.nonFiniteCheck },
  outer: {"end":263},
  source: "queries/json_documents.sql",
  sqlcommenter: true,
  drivers: [reylo.syncSqliteDriver],
}) as Query<jsonDocuments.Params, jsonDocuments.Row, "maybeOne", "sqlite", jsonDocuments.QueryError> & QueryColumns<jsonDocuments.Row> & {
  readonly source: string;
  readonly "~standard": jsonDocuments.StandardQuery;
};
export declare namespace jsonDocuments {
  type Params = { id: number };
  type Row = { empty_object: Record<never, never>; empty_array: []; mixed: [string | null, Json, number]; document: { document: Json }; ids_by_name: { [key: string]: number } };
  type QueryError = import("reylo").SqliteQueryError<{}>;
  interface StandardQuery { readonly query: { readonly columns: readonly [{ readonly name: "empty_object"; decode(value: string | number | bigint | Uint8Array): Record<never, never> }, { readonly name: "empty_array"; decode(value: string | number | bigint | Uint8Array): [] }, { readonly name: "mixed"; decode(value: string | number | bigint | Uint8Array): [string | null, Json, number] }, { readonly name: "document"; decode(value: string | number | bigint | Uint8Array): { document: Json } }, { readonly name: "ids_by_name"; decode(value: string | number | bigint | Uint8Array): { [key: string]: number } }] } }
}

/**
 * ```sql
 * SELECT id, title, body, created_at, updated_at
 * FROM notes
 * WHERE owner_id = :owner_id
 * ORDER BY id DESC
 * LIMIT :page_size::integer;
 * ```
 */
export const listNotes = /* @__PURE__ */ reylo.defineSqliteQuery({
  sql: "SELECT id, title, body, created_at, updated_at\nFROM notes\nWHERE owner_id = :owner_id\nORDER BY id DESC\nLIMIT :page_size::integer;\n",
  params: ["owner_id","page_size"],
  cardinality: "many",
  readOnly: true,
  text: "SELECT id, title, body, created_at, updated_at\nFROM notes\nWHERE owner_id = ?\nORDER BY id DESC\nLIMIT CAST(? AS INTEGER);",
  order: ["owner_id","page_size"],
  marks: [[75,76],[105,106]],
  inputs: {"owner_id":{"type":{"kind":"integer","bits":64},"kind":"int","nullable":false},"page_size":{"type":{"kind":"integer","bits":64},"kind":"int","cast":"integer","nullable":false}},
  columns: [["id","text"],["title","text"],["body","text"],["created_at","int"],["updated_at","int"]],
  row: (v) => ({ "id": v[0], "title": v[1], "body": v[2], "created_at": v[3], "updated_at": v[4] }),
  valueChecks: { nonFinite: reylo.nonFiniteCheck },
  outer: {"order":true,"limit":true,"end":118},
  source: "queries/list_notes.sql",
  sqlcommenter: true,
  checks: reylo.checks,
  drivers: [reylo.syncSqliteDriver],
}) as Query<listNotes.Params, listNotes.Row, "many", "sqlite", listNotes.QueryError> & QueryColumns<listNotes.Row> & {
  readonly source: string;
  readonly "~standard": listNotes.StandardQuery;
};
export declare namespace listNotes {
  type Params = { owner_id: number; page_size: number };
  type Row = { id: string | null; title: string; body: string; created_at: number; updated_at: number };
  type QueryError = import("reylo").SqliteQueryError<{}>;
  interface StandardQuery { readonly query: { readonly columns: readonly [{ readonly name: "id"; decode(value: string | number | bigint | Uint8Array): string }, { readonly name: "title"; decode(value: string | number | bigint | Uint8Array): string }, { readonly name: "body"; decode(value: string | number | bigint | Uint8Array): string }, { readonly name: "created_at"; decode(value: string | number | bigint | Uint8Array): number }, { readonly name: "updated_at"; decode(value: string | number | bigint | Uint8Array): number }] } }
}

/**
 * ```sql
 * SELECT id, name FROM people_names WHERE name LIKE :pattern ORDER BY id;
 * ```
 */
export const listPeople = /* @__PURE__ */ reylo.defineSqliteQuery({
  sql: "SELECT id, name FROM people_names WHERE name LIKE :pattern ORDER BY id;\n",
  params: ["pattern"],
  cardinality: "many",
  readOnly: true,
  text: "SELECT id, name FROM people_names WHERE name LIKE ? ORDER BY id;",
  order: ["pattern"],
  marks: [[50,51]],
  inputs: {"pattern":{"type":{"kind":"string","encoding":"UTF-8","ill_formed":true},"kind":"text","nullable":false}},
  columns: [["id","int"],["name","text"]],
  row: (v) => ({ "id": v[0], "name": v[1] }),
  valueChecks: { nonFinite: reylo.nonFiniteCheck },
  outer: {"order":true,"end":63},
  source: "queries/list-people.sql",
  sqlcommenter: true,
  drivers: [reylo.syncSqliteDriver],
}) as Query<listPeople.Params, listPeople.Row, "many", "sqlite", listPeople.QueryError> & QueryColumns<listPeople.Row> & {
  readonly source: string;
  readonly "~standard": listPeople.StandardQuery;
};
export declare namespace listPeople {
  type Params = { pattern: string };
  type Row = { id: number; name: string };
  type QueryError = import("reylo").SqliteQueryError<{}>;
  interface StandardQuery { readonly query: { readonly columns: readonly [{ readonly name: "id"; decode(value: string | number | bigint | Uint8Array): number }, { readonly name: "name"; decode(value: string | number | bigint | Uint8Array): string }] } }
}

/**
 * ```sql
 * SELECT p.name,
 *     json_object('total_cents', o.total_cents, 'active', p.active, 'score', p.score,
 *         'pair', json_array(o.id, o.status), 'flags', json_object('big', o.total_cents > 100)) AS summary,
 *     (SELECT json_group_array(id) FROM orders WHERE person_id = p.id) AS order_ids,
 *     json_extract(p.nick, '$.a') AS extracted,
 *     CASE WHEN o.total_cents > 100 THEN 'big' ELSE 'small' END AS size,
 *     'order' AS kind,
 *     o.total_cents > 100 AS is_big,
 *     CASE WHEN o.status = 'open' THEN 1 ELSE 2 END AS code
 * FROM orders o
 * JOIN people p ON p.id = o.person_id
 * ORDER BY o.id;
 * ```
 */
export const orderSummaries = /* @__PURE__ */ reylo.defineSqliteQuery({
  sql: "SELECT p.name,\n    json_object('total_cents', o.total_cents, 'active', p.active, 'score', p.score,\n        'pair', json_array(o.id, o.status), 'flags', json_object('big', o.total_cents > 100)) AS summary,\n    (SELECT json_group_array(id) FROM orders WHERE person_id = p.id) AS order_ids,\n    json_extract(p.nick, '$.a') AS extracted,\n    CASE WHEN o.total_cents > 100 THEN 'big' ELSE 'small' END AS size,\n    'order' AS kind,\n    o.total_cents > 100 AS is_big,\n    CASE WHEN o.status = 'open' THEN 1 ELSE 2 END AS code\nFROM orders o\nJOIN people p ON p.id = o.person_id\nORDER BY o.id;\n",
  params: [],
  cardinality: "many",
  readOnly: true,
  text: "SELECT p.name,\n    json_object('total_cents', o.total_cents, 'active', p.active, 'score', p.score,\n        'pair', json_array(o.id, o.status), 'flags', json_object('big', o.total_cents > 100)) AS summary,\n    (SELECT json_group_array(id) FROM orders WHERE person_id = p.id) AS order_ids,\n    json_extract(p.nick, '$.a') AS extracted,\n    CASE WHEN o.total_cents > 100 THEN 'big' ELSE 'small' END AS size,\n    'order' AS kind,\n    o.total_cents > 100 AS is_big,\n    CASE WHEN o.status = 'open' THEN 1 ELSE 2 END AS code\nFROM orders o\nJOIN people p ON p.id = o.person_id\nORDER BY o.id;",
  order: [],
  marks: [],
  inputs: {},
  columns: [["name","text"],["summary","json"],["order_ids","json"],["extracted","unknown"],["size","text"],["kind","text"],["is_big","bool"],["code","int"]],
  row: (v) => ({ "name": v[0], "summary": v[1], "order_ids": v[2], "extracted": v[3], "size": v[4], "kind": v[5], "is_big": v[6], "code": v[7] }),
  nonFinite: [null,{"keys":[["total_cents","integer"],["active","integer"],["pair",{"items":false,"elements":["integer",null]}],["flags",{"keys":[["big","integer"]]}]]},{"items":"integer"},null,null,null,null,null],
  jsonNumbers: reylo.jsonNumbers,
  outer: {"order":true,"end":582},
  source: "queries/order_summaries.sql",
  sqlcommenter: true,
  drivers: [reylo.syncSqliteDriver],
}) as Query<orderSummaries.Params, orderSummaries.Row, "many", "sqlite", orderSummaries.QueryError> & QueryColumns<orderSummaries.Row> & {
  readonly source: string;
  readonly "~standard": orderSummaries.StandardQuery;
};
export declare namespace orderSummaries {
  type Params = Record<string, never>;
  type Row = { name: string; summary: { total_cents: number; active: number | string; score: number | null; pair: [number, string]; flags: { big: number } }; order_ids: number[]; extracted: unknown | null; size: "big" | "small"; kind: "order"; is_big: boolean; code: 1 | 2 };
  type QueryError = import("reylo").SqliteQueryError<{}>;
  interface StandardQuery { readonly query: { readonly columns: readonly [{ readonly name: "name"; decode(value: string | number | bigint | Uint8Array): string }, { readonly name: "summary"; decode(value: string | number | bigint | Uint8Array): { total_cents: number; active: number | string; score: number | null; pair: [number, string]; flags: { big: number } } }, { readonly name: "order_ids"; decode(value: string | number | bigint | Uint8Array): number[] }, { readonly name: "extracted"; decode(value: string | number | bigint | Uint8Array): unknown }, { readonly name: "size"; decode(value: string | number | bigint | Uint8Array): "big" | "small" }, { readonly name: "kind"; decode(value: string | number | bigint | Uint8Array): "order" }, { readonly name: "is_big"; decode(value: string | number | bigint | Uint8Array): boolean }, { readonly name: "code"; decode(value: string | number | bigint | Uint8Array): 1 | 2 }] } }
}

/**
 * ```sql
 * SELECT p.id AS person_id, p.name, o.id AS order_id, o.total_cents, o.status, o.receipt,
 *     count(*) OVER () AS total
 * FROM people p
 * LEFT JOIN orders o ON o.person_id = p.id
 * WHERE p.active = :active
 * ORDER BY p.id, o.id;
 * ```
 */
export const personOrders = /* @__PURE__ */ reylo.defineSqliteQuery({
  sql: "SELECT p.id AS person_id, p.name, o.id AS order_id, o.total_cents, o.status, o.receipt,\n    count(*) OVER () AS total\nFROM people p\nLEFT JOIN orders o ON o.person_id = p.id\nWHERE p.active = :active\nORDER BY p.id, o.id;\n",
  params: ["active"],
  cardinality: "many",
  readOnly: true,
  text: "SELECT p.id AS person_id, p.name, o.id AS order_id, o.total_cents, o.status, o.receipt,\n    count(*) OVER () AS total\nFROM people p\nLEFT JOIN orders o ON o.person_id = p.id\nWHERE p.active = ?\nORDER BY p.id, o.id;",
  order: ["active"],
  marks: [[190,191]],
  inputs: {"active":{"type":{"kind":"union","members":[{"kind":"integer","bits":64},{"kind":"float","exponent_bits":11,"mantissa_bits":52,"infinity":true},{"kind":"string","encoding":"UTF-8","ill_formed":true},{"kind":"bytes"}],"label":"NUMERIC"},"kind":"int|float|text","nullable":false}},
  columns: [["person_id","int"],["name","text"],["order_id","int"],["total_cents","int"],["status","text"],["receipt","bytes"],["total","int"]],
  row: (v) => ({ "person_id": v[0], "name": v[1], "order_id": v[2], "total_cents": v[3], "status": v[4], "receipt": v[5], "total": v[6] }),
  valueChecks: { nonFinite: reylo.nonFiniteCheck },
  outer: {"order":true,"end":211},
  source: "queries/person_orders.sql",
  sqlcommenter: true,
  drivers: [reylo.syncSqliteDriver],
}) as Query<personOrders.Params, personOrders.Row, "many", "sqlite", personOrders.QueryError> & QueryColumns<personOrders.Row> & {
  readonly source: string;
  readonly "~standard": personOrders.StandardQuery;
};
export declare namespace personOrders {
  type Params = { active: number | string | boolean };
  type Row = { person_id: number; name: string; order_id: number | null; total_cents: number | null; status: string | null; receipt: Uint8Array | null; total: number };
  type QueryError = import("reylo").SqliteQueryError<{}>;
  interface StandardQuery { readonly query: { readonly columns: readonly [{ readonly name: "person_id"; decode(value: string | number | bigint | Uint8Array): number }, { readonly name: "name"; decode(value: string | number | bigint | Uint8Array): string }, { readonly name: "order_id"; decode(value: string | number | bigint | Uint8Array): number }, { readonly name: "total_cents"; decode(value: string | number | bigint | Uint8Array): number }, { readonly name: "status"; decode(value: string | number | bigint | Uint8Array): string }, { readonly name: "receipt"; decode(value: string | number | bigint | Uint8Array): Uint8Array }, { readonly name: "total"; decode(value: string | number | bigint | Uint8Array): number }] } }
}

/**
 * ```sql
 * INSERT INTO settings ("key", "value")
 * VALUES (:key, :value::json('{"type":"object","properties":{"x":{"type":"integer"}},"required":["x"]}'));
 * ```
 */
export const putOpenSetting = /* @__PURE__ */ reylo.defineSqliteQuery({
  sql: "INSERT INTO settings (\"key\", \"value\")\nVALUES (:key, :value::json('{\"type\":\"object\",\"properties\":{\"x\":{\"type\":\"integer\"}},\"required\":[\"x\"]}'));\n",
  params: ["key","value"],
  cardinality: "none",
  text: "INSERT INTO settings (\"key\", \"value\")\nVALUES (?, ?);",
  order: ["key","value"],
  marks: [[46,47],[49,50]],
  inputs: {"key":{"type":{"kind":"string","encoding":"UTF-8","ill_formed":true},"kind":"text","nullable":false},"value":{"type":{"kind":"json","schema":{"type":"object","properties":{"x":{"type":"integer"}},"required":["x"],"additionalProperties":true,"$schema":"https://json-schema.org/draft/2020-12/schema"},"label":"json"},"kind":"json","schema":{"type":"object","properties":{"x":{"type":"integer"}},"required":["x"]},"nullable":true}},
  columns: [],
  jsonWriter: reylo.jsonWriter,
  valueChecks: { nonFinite: reylo.nonFiniteCheck },
  source: "queries/put_open_setting.sql",
  sqlcommenter: true,
  checks: reylo.checks,
  drivers: [reylo.syncSqliteDriver],
}) as Query<putOpenSetting.Params, putOpenSetting.Row, "none", "sqlite", putOpenSetting.QueryError> & QueryColumns<putOpenSetting.Row> & {
  readonly source: string;
  readonly "~standard": putOpenSetting.StandardQuery;
};
export declare namespace putOpenSetting {
  type Params = { key: string; value?: { x: number | bigint } | null };
  type Row = never;
  type QueryError = import("reylo").SqliteQueryError<{
    "SQLITE_CONSTRAINT": { columns: readonly ["key"]; table: "settings" };
    "SQLITE_CONSTRAINT_NOTNULL": { columns: readonly ["key"]; table: "settings" };
    "SQLITE_CONSTRAINT_PRIMARYKEY": { columns: readonly ["key"]; table: "settings" };
  }>;
  interface StandardQuery { readonly query: { readonly columns: readonly [] } }
}

/**
 * ```sql
 * INSERT INTO settings ("key", "value")
 * VALUES (:key, :value::json('{"type":"object","properties":{"x":{"type":"integer"},"tags":{"type":"array","items":{"type":"string"}},"button":{"enum":["left","right"]},"ratio":{"type":["number","null"]}},"required":["x"],"additionalProperties":false}'))
 * RETURNING "key", "value", "has space", "quote""d", "select", "constructor";
 * ```
 */
export const putSetting = /* @__PURE__ */ reylo.defineSqliteQuery({
  sql: "INSERT INTO settings (\"key\", \"value\")\nVALUES (:key, :value::json('{\"type\":\"object\",\"properties\":{\"x\":{\"type\":\"integer\"},\"tags\":{\"type\":\"array\",\"items\":{\"type\":\"string\"}},\"button\":{\"enum\":[\"left\",\"right\"]},\"ratio\":{\"type\":[\"number\",\"null\"]}},\"required\":[\"x\"],\"additionalProperties\":false}'))\nRETURNING \"key\", \"value\", \"has space\", \"quote\"\"d\", \"select\", \"constructor\";\n",
  params: ["key","value"],
  cardinality: "one",
  text: "INSERT INTO settings (\"key\", \"value\")\nVALUES (?, ?)\nRETURNING \"key\", \"value\", \"has space\", \"quote\"\"d\", \"select\", \"constructor\";",
  order: ["key","value"],
  marks: [[46,47],[49,50]],
  inputs: {"key":{"type":{"kind":"string","encoding":"UTF-8","ill_formed":true},"kind":"text","nullable":false},"value":{"type":{"kind":"json","schema":{"type":"object","properties":{"x":{"type":"integer"},"tags":{"type":"array","items":{"type":"string"}},"button":{"enum":["left","right"]},"ratio":{"type":["number","null"]}},"required":["x"],"additionalProperties":false,"$schema":"https://json-schema.org/draft/2020-12/schema"},"label":"json"},"kind":"json","schema":{"type":"object","properties":{"x":{"type":"integer"},"tags":{"type":"array","items":{"type":"string"}},"button":{"enum":["left","right"]},"ratio":{"type":["number","null"]}},"required":["x"],"additionalProperties":false},"nullable":true}},
  columns: [["key","text"],["value","text"],["has space","int"],["quote\"d","text"],["select","text"],["constructor","text"]],
  row: (v) => ({ "key": v[0], "value": v[1], "has space": v[2], "quote\"d": v[3], "select": v[4], "constructor": v[5] }),
  jsonWriter: reylo.jsonWriter,
  valueChecks: { nonFinite: reylo.nonFiniteCheck },
  source: "queries/put_setting.sql",
  sqlcommenter: true,
  checks: reylo.checks,
  drivers: [reylo.syncSqliteDriver],
}) as Query<putSetting.Params, putSetting.Row, "one", "sqlite", putSetting.QueryError> & QueryColumns<putSetting.Row> & {
  readonly source: string;
  readonly "~standard": putSetting.StandardQuery;
};
export declare namespace putSetting {
  type Params = { key: string; value?: { x: number | bigint; tags?: string[]; button?: "left" | "right"; ratio?: number | null } | null };
  type Row = { key: string; value: string | null; "has space": number | null; "quote\"d": string | null; select: string | null; constructor: string | null };
  type QueryError = import("reylo").SqliteQueryError<{
    "SQLITE_CONSTRAINT": { columns: readonly ["key"]; table: "settings" };
    "SQLITE_CONSTRAINT_NOTNULL": { columns: readonly ["key"]; table: "settings" };
    "SQLITE_CONSTRAINT_PRIMARYKEY": { columns: readonly ["key"]; table: "settings" };
  }>;
  interface StandardQuery { readonly query: { readonly columns: readonly [{ readonly name: "key"; decode(value: string | number | bigint | Uint8Array): string }, { readonly name: "value"; decode(value: string | number | bigint | Uint8Array): string }, { readonly name: "has space"; decode(value: string | number | bigint | Uint8Array): number }, { readonly name: "quote\"d"; decode(value: string | number | bigint | Uint8Array): string }, { readonly name: "select"; decode(value: string | number | bigint | Uint8Array): string }, { readonly name: "constructor"; decode(value: string | number | bigint | Uint8Array): string }] } }
}

/**
 * ```sql
 * SELECT * FROM notes;
 * ```
 */
export const selectNotes = /* @__PURE__ */ reylo.defineSqliteQuery({
  sql: "SELECT * FROM notes;\n",
  params: [],
  cardinality: "many",
  readOnly: true,
  text: "SELECT * FROM notes;",
  order: [],
  marks: [],
  inputs: {},
  columns: [["id","text"],["owner_id","int"],["title","text"],["body","text"],["created_at","int"],["updated_at","int"]],
  row: (v) => ({ "id": v[0], "owner_id": v[1], "title": v[2], "body": v[3], "created_at": v[4], "updated_at": v[5] }),
  outer: {"end":19},
  source: "queries/select_notes.sql",
  sqlcommenter: true,
  drivers: [reylo.syncSqliteDriver],
}) as Query<selectNotes.Params, selectNotes.Row, "many", "sqlite", selectNotes.QueryError> & QueryColumns<selectNotes.Row> & {
  readonly source: string;
  readonly "~standard": selectNotes.StandardQuery;
};
export declare namespace selectNotes {
  type Params = Record<string, never>;
  type Row = { id: string | null; owner_id: number; title: string; body: string; created_at: number; updated_at: number };
  type QueryError = import("reylo").SqliteQueryError<{}>;
  interface StandardQuery { readonly query: { readonly columns: readonly [{ readonly name: "id"; decode(value: string | number | bigint | Uint8Array): string }, { readonly name: "owner_id"; decode(value: string | number | bigint | Uint8Array): number }, { readonly name: "title"; decode(value: string | number | bigint | Uint8Array): string }, { readonly name: "body"; decode(value: string | number | bigint | Uint8Array): string }, { readonly name: "created_at"; decode(value: string | number | bigint | Uint8Array): number }, { readonly name: "updated_at"; decode(value: string | number | bigint | Uint8Array): number }] } }
}

/**
 * ```sql
 * SELECT * FROM orders;
 * ```
 */
export const selectOrders = /* @__PURE__ */ reylo.defineSqliteQuery({
  sql: "SELECT * FROM orders;\n",
  params: [],
  cardinality: "many",
  readOnly: true,
  text: "SELECT * FROM orders;",
  order: [],
  marks: [],
  inputs: {},
  columns: [["id","int"],["person_id","int"],["total_cents","int"],["status","text"],["receipt","bytes"],["extra","unknown"],["ratio","float"]],
  row: (v) => ({ "id": v[0], "person_id": v[1], "total_cents": v[2], "status": v[3], "receipt": v[4], "extra": v[5], "ratio": v[6] }),
  outer: {"end":20},
  source: "queries/select_orders.sql",
  sqlcommenter: true,
  drivers: [reylo.syncSqliteDriver],
}) as Query<selectOrders.Params, selectOrders.Row, "many", "sqlite", selectOrders.QueryError> & QueryColumns<selectOrders.Row> & {
  readonly source: string;
  readonly "~standard": selectOrders.StandardQuery;
};
export declare namespace selectOrders {
  type Params = Record<string, never>;
  type Row = { id: number; person_id: number; total_cents: number; status: string; receipt: Uint8Array | null; extra: unknown | null; ratio: number };
  type QueryError = import("reylo").SqliteQueryError<{}>;
  interface StandardQuery { readonly query: { readonly columns: readonly [{ readonly name: "id"; decode(value: string | number | bigint | Uint8Array): number }, { readonly name: "person_id"; decode(value: string | number | bigint | Uint8Array): number }, { readonly name: "total_cents"; decode(value: string | number | bigint | Uint8Array): number }, { readonly name: "status"; decode(value: string | number | bigint | Uint8Array): string }, { readonly name: "receipt"; decode(value: string | number | bigint | Uint8Array): Uint8Array }, { readonly name: "extra"; decode(value: string | number | bigint | Uint8Array): unknown }, { readonly name: "ratio"; decode(value: string | number | bigint | Uint8Array): number }] } }
}

/**
 * ```sql
 * SELECT * FROM people;
 * ```
 */
export const selectPeople = /* @__PURE__ */ reylo.defineSqliteQuery({
  sql: "SELECT * FROM people;\n",
  params: [],
  cardinality: "many",
  readOnly: true,
  text: "SELECT * FROM people;",
  order: [],
  marks: [],
  inputs: {},
  columns: [["id","int"],["name","text"],["email","text"],["nick","text"],["github_id","int8"],["active","bool"],["score","float"],["balance","int|float|text"],["born","int|float|text"],["avatar","bytes"],["misc","unknown"],["handle","text"],["created_at","text"],["name_upper","text"],["name_length","int"]],
  row: (v) => ({ "id": v[0], "name": v[1], "email": v[2], "nick": v[3], "github_id": v[4], "active": v[5], "score": v[6], "balance": v[7], "born": v[8], "avatar": v[9], "misc": v[10], "handle": v[11], "created_at": v[12], "name_upper": v[13], "name_length": v[14] }),
  outer: {"end":20},
  source: "queries/select_people.sql",
  sqlcommenter: true,
  drivers: [reylo.syncSqliteDriver],
}) as Query<selectPeople.Params, selectPeople.Row, "many", "sqlite", selectPeople.QueryError> & QueryColumns<selectPeople.Row> & {
  readonly source: string;
  readonly "~standard": selectPeople.StandardQuery;
};
export declare namespace selectPeople {
  type Params = Record<string, never>;
  type Row = { id: number; name: string; email: string | null; nick: string | null; github_id: bigint | null; active: boolean; score: number | null; balance: number | string | null; born: number | string | null; avatar: Uint8Array | null; misc: unknown | null; handle: string; created_at: string; name_upper: string | null; name_length: number | null };
  type QueryError = import("reylo").SqliteQueryError<{}>;
  interface StandardQuery { readonly query: { readonly columns: readonly [{ readonly name: "id"; decode(value: string | number | bigint | Uint8Array): number }, { readonly name: "name"; decode(value: string | number | bigint | Uint8Array): string }, { readonly name: "email"; decode(value: string | number | bigint | Uint8Array): string }, { readonly name: "nick"; decode(value: string | number | bigint | Uint8Array): string }, { readonly name: "github_id"; decode(value: string | number | bigint | Uint8Array): bigint }, { readonly name: "active"; decode(value: string | number | bigint | Uint8Array): boolean }, { readonly name: "score"; decode(value: string | number | bigint | Uint8Array): number }, { readonly name: "balance"; decode(value: string | number | bigint | Uint8Array): number | string }, { readonly name: "born"; decode(value: string | number | bigint | Uint8Array): number | string }, { readonly name: "avatar"; decode(value: string | number | bigint | Uint8Array): Uint8Array }, { readonly name: "misc"; decode(value: string | number | bigint | Uint8Array): unknown }, { readonly name: "handle"; decode(value: string | number | bigint | Uint8Array): string }, { readonly name: "created_at"; decode(value: string | number | bigint | Uint8Array): string }, { readonly name: "name_upper"; decode(value: string | number | bigint | Uint8Array): string }, { readonly name: "name_length"; decode(value: string | number | bigint | Uint8Array): number }] } }
}

/**
 * ```sql
 * SELECT * FROM people_names;
 * ```
 */
export const selectPeopleNames = /* @__PURE__ */ reylo.defineSqliteQuery({
  sql: "SELECT * FROM people_names;\n",
  params: [],
  cardinality: "many",
  readOnly: true,
  text: "SELECT * FROM people_names;",
  order: [],
  marks: [],
  inputs: {},
  columns: [["id","int"],["name","text"]],
  row: (v) => ({ "id": v[0], "name": v[1] }),
  outer: {"end":26},
  source: "queries/select_people_names.sql",
  sqlcommenter: true,
  drivers: [reylo.syncSqliteDriver],
}) as Query<selectPeopleNames.Params, selectPeopleNames.Row, "many", "sqlite", selectPeopleNames.QueryError> & QueryColumns<selectPeopleNames.Row> & {
  readonly source: string;
  readonly "~standard": selectPeopleNames.StandardQuery;
};
export declare namespace selectPeopleNames {
  type Params = Record<string, never>;
  type Row = { id: number; name: string };
  type QueryError = import("reylo").SqliteQueryError<{}>;
  interface StandardQuery { readonly query: { readonly columns: readonly [{ readonly name: "id"; decode(value: string | number | bigint | Uint8Array): number }, { readonly name: "name"; decode(value: string | number | bigint | Uint8Array): string }] } }
}

/**
 * ```sql
 * SELECT * FROM settings;
 * ```
 */
export const selectSettings = /* @__PURE__ */ reylo.defineSqliteQuery({
  sql: "SELECT * FROM settings;\n",
  params: [],
  cardinality: "many",
  readOnly: true,
  text: "SELECT * FROM settings;",
  order: [],
  marks: [],
  inputs: {},
  columns: [["key","text"],["value","text"],["has space","int"],["quote\"d","text"],["select","text"],["constructor","text"]],
  row: (v) => ({ "key": v[0], "value": v[1], "has space": v[2], "quote\"d": v[3], "select": v[4], "constructor": v[5] }),
  outer: {"end":22},
  source: "queries/select_settings.sql",
  sqlcommenter: true,
  drivers: [reylo.syncSqliteDriver],
}) as Query<selectSettings.Params, selectSettings.Row, "many", "sqlite", selectSettings.QueryError> & QueryColumns<selectSettings.Row> & {
  readonly source: string;
  readonly "~standard": selectSettings.StandardQuery;
};
export declare namespace selectSettings {
  type Params = Record<string, never>;
  type Row = { key: string; value: string | null; "has space": number | null; "quote\"d": string | null; select: string | null; constructor: string | null };
  type QueryError = import("reylo").SqliteQueryError<{}>;
  interface StandardQuery { readonly query: { readonly columns: readonly [{ readonly name: "key"; decode(value: string | number | bigint | Uint8Array): string }, { readonly name: "value"; decode(value: string | number | bigint | Uint8Array): string }, { readonly name: "has space"; decode(value: string | number | bigint | Uint8Array): number }, { readonly name: "quote\"d"; decode(value: string | number | bigint | Uint8Array): string }, { readonly name: "select"; decode(value: string | number | bigint | Uint8Array): string }, { readonly name: "constructor"; decode(value: string | number | bigint | Uint8Array): string }] } }
}

/**
 * ```sql
 * UPDATE notes
 * SET title = coalesce(:title::nullable(text), title),
 *     body = coalesce(:body::nullable(text), body),
 *     updated_at = :now::integer
 * WHERE owner_id = :owner_id AND id = :id
 * RETURNING id, title, body, created_at, updated_at;
 * ```
 */
export const updateNote = /* @__PURE__ */ reylo.defineSqliteQuery({
  sql: "UPDATE notes\nSET title = coalesce(:title::nullable(text), title),\n    body = coalesce(:body::nullable(text), body),\n    updated_at = :now::integer\nWHERE owner_id = :owner_id AND id = :id\nRETURNING id, title, body, created_at, updated_at;\n",
  params: ["title","body","now","owner_id","id"],
  cardinality: "maybeOne",
  text: "UPDATE notes\nSET title = coalesce(CAST(? AS TEXT), title),\n    body = coalesce(CAST(? AS TEXT), body),\n    updated_at = CAST(? AS INTEGER)\nWHERE owner_id = ? AND id = ?\nRETURNING id, title, body, created_at, updated_at;",
  order: ["title","body","now","owner_id","id"],
  marks: [[39,40],[84,85],[125,126],[156,157],[167,168]],
  inputs: {"title":{"type":{"kind":"string","encoding":"UTF-8","ill_formed":true},"kind":"text","cast":"text","nullable":true},"body":{"type":{"kind":"string","encoding":"UTF-8","ill_formed":true},"kind":"text","cast":"text","nullable":true},"now":{"type":{"kind":"integer","bits":64},"kind":"int","cast":"integer","nullable":false},"owner_id":{"type":{"kind":"integer","bits":64},"kind":"int","nullable":false},"id":{"type":{"kind":"string","encoding":"UTF-8","ill_formed":true},"kind":"text","nullable":false}},
  columns: [["id","text"],["title","text"],["body","text"],["created_at","int"],["updated_at","int"]],
  row: (v) => ({ "id": v[0], "title": v[1], "body": v[2], "created_at": v[3], "updated_at": v[4] }),
  valueChecks: { nonFinite: reylo.nonFiniteCheck },
  source: "queries/update_note.sql",
  sqlcommenter: true,
  checks: reylo.checks,
  drivers: [reylo.syncSqliteDriver],
}) as Query<updateNote.Params, updateNote.Row, "maybeOne", "sqlite", updateNote.QueryError> & QueryColumns<updateNote.Row> & {
  readonly source: string;
  readonly "~standard": updateNote.StandardQuery;
};
export declare namespace updateNote {
  type Params = { title?: string | null; body?: string | null; now: number; owner_id: number; id: string };
  type Row = { id: string | null; title: string; body: string; created_at: number; updated_at: number };
  type QueryError = import("reylo").SqliteQueryError<{
    "SQLITE_CONSTRAINT": { columns: readonly ["body"] | readonly ["created_at"] | readonly ["id"] | readonly ["owner_id"] | readonly ["rowid"] | readonly ["title"] | readonly ["updated_at"]; table: "notes" };
    "SQLITE_CONSTRAINT_NOTNULL": { columns: readonly ["body"] | readonly ["created_at"] | readonly ["id"] | readonly ["owner_id"] | readonly ["title"] | readonly ["updated_at"]; table: "notes" };
    "SQLITE_CONSTRAINT_PRIMARYKEY": { columns: readonly ["id"]; table: "notes" };
    "SQLITE_CONSTRAINT_ROWID": { columns: readonly ["rowid"]; table: "notes" };
  }>;
  interface StandardQuery { readonly query: { readonly columns: readonly [{ readonly name: "id"; decode(value: string | number | bigint | Uint8Array): string }, { readonly name: "title"; decode(value: string | number | bigint | Uint8Array): string }, { readonly name: "body"; decode(value: string | number | bigint | Uint8Array): string }, { readonly name: "created_at"; decode(value: string | number | bigint | Uint8Array): number }, { readonly name: "updated_at"; decode(value: string | number | bigint | Uint8Array): number }] } }
}
