// Written by `reylo generate:typescript` from queries: edit the queries and run it again, never this file.
import * as reylo from "reylo/module";
import type { Query, QueryColumns } from "reylo";

/**
 * ```sql
 * INSERT INTO files (name, data, thumbnail) VALUES (:name, :data, :thumbnail)
 * RETURNING id, data, thumbnail;
 * ```
 */
export const addFile = /* @__PURE__ */ reylo.defineSqliteQuery({
  sql: "INSERT INTO files (name, data, thumbnail) VALUES (:name, :data, :thumbnail)\nRETURNING id, data, thumbnail;\n",
  params: ["name","data","thumbnail"],
  cardinality: "one",
  text: "INSERT INTO files (name, data, thumbnail) VALUES (?, ?, ?)\nRETURNING id, data, thumbnail;",
  order: ["name","data","thumbnail"],
  marks: [[50,51],[53,54],[56,57]],
  inputs: {"name":{"type":{"kind":"string","encoding":"UTF-8","ill_formed":true},"kind":"text","nullable":false},"data":{"type":{"kind":"bytes"},"kind":"bytes","nullable":false,"codec":"bytes:string"},"thumbnail":{"type":{"kind":"bytes"},"kind":"bytes","nullable":true,"codec":"bytes:string"}},
  columns: [["id","int"],["data","bytes"],["thumbnail","bytes"]],
  codecs: {"data":"bytes:string","thumbnail":"bytes:string"},
  codecRuntime: reylo.codecRuntime,
  row: (v) => ({ "id": v[0], "data": v[1], "thumbnail": v[2] }),
  valueChecks: { binary: reylo.binaryCheck, nonFinite: reylo.nonFiniteCheck },
  source: "queries/add_file.sql",
  sqlcommenter: true,
  drivers: [reylo.syncSqliteDriver],
}) as Query<addFile.Params, addFile.Row, "one", "sqlite", addFile.QueryError> & QueryColumns<addFile.Row> & {
  readonly source: string;
  readonly "~standard": addFile.StandardQuery;
};
export declare namespace addFile {
  type Params = { name: string; data: string; thumbnail?: string | null };
  type Row = { id: number; data: string; thumbnail: string | null };
  type QueryError = import("reylo").SqliteQueryError<{
    "SQLITE_CONSTRAINT": { columns: readonly ["data"] | readonly ["id"] | readonly ["name"] | readonly ["rowid"] | readonly ["thumbnail"]; table: "files" };
    "SQLITE_CONSTRAINT_DATATYPE": { columns: readonly ["data"] | readonly ["id"] | readonly ["name"] | readonly ["thumbnail"]; table: "files" };
    "SQLITE_CONSTRAINT_NOTNULL": { columns: readonly ["data"] | readonly ["id"] | readonly ["name"]; table: "files" };
    "SQLITE_CONSTRAINT_PRIMARYKEY": { columns: readonly ["id"]; table: "files" };
    "SQLITE_CONSTRAINT_ROWID": { columns: readonly ["rowid"]; table: "files" };
  }>;
  interface StandardQuery { readonly query: { readonly columns: readonly [{ readonly name: "id"; decode(value: string | number | bigint | Uint8Array): number }, { readonly name: "data"; decode(value: string | number | bigint | Uint8Array): string }, { readonly name: "thumbnail"; decode(value: string | number | bigint | Uint8Array): string }] } }
}

/**
 * ```sql
 * SELECT id, name, data, thumbnail FROM files WHERE id = :id;
 * ```
 */
export const getFile = /* @__PURE__ */ reylo.defineSqliteQuery({
  sql: "SELECT id, name, data, thumbnail FROM files WHERE id = :id;\n",
  params: ["id"],
  cardinality: "maybeOne",
  readOnly: true,
  text: "SELECT id, name, data, thumbnail FROM files WHERE id = ?;",
  order: ["id"],
  marks: [[55,56]],
  inputs: {"id":{"type":{"kind":"integer","bits":64},"kind":"int","nullable":false}},
  columns: [["id","int"],["name","text"],["data","bytes"],["thumbnail","bytes"]],
  codecs: {"data":"bytes:string","thumbnail":"bytes:string"},
  codecRuntime: reylo.codecRuntime,
  row: (v) => ({ "id": v[0], "name": v[1], "data": v[2], "thumbnail": v[3] }),
  valueChecks: { nonFinite: reylo.nonFiniteCheck },
  outer: {"end":56},
  source: "queries/get_file.sql",
  sqlcommenter: true,
  drivers: [reylo.syncSqliteDriver],
}) as Query<getFile.Params, getFile.Row, "maybeOne", "sqlite", getFile.QueryError> & QueryColumns<getFile.Row> & {
  readonly source: string;
  readonly "~standard": getFile.StandardQuery;
};
export declare namespace getFile {
  type Params = { id: number };
  type Row = { id: number; name: string; data: string; thumbnail: string | null };
  type QueryError = import("reylo").SqliteQueryError<{}>;
  interface StandardQuery { readonly query: { readonly columns: readonly [{ readonly name: "id"; decode(value: string | number | bigint | Uint8Array): number }, { readonly name: "name"; decode(value: string | number | bigint | Uint8Array): string }, { readonly name: "data"; decode(value: string | number | bigint | Uint8Array): string }, { readonly name: "thumbnail"; decode(value: string | number | bigint | Uint8Array): string }] } }
}

/**
 * ```sql
 * SELECT id, content FROM attachments ORDER BY id;
 * ```
 */
export const listAttachments = /* @__PURE__ */ reylo.defineSqliteQuery({
  sql: "SELECT id, content FROM attachments ORDER BY id;\n",
  params: [],
  cardinality: "many",
  readOnly: true,
  text: "SELECT id, content FROM attachments ORDER BY id;",
  order: [],
  marks: [],
  inputs: {},
  columns: [["id","int"],["content","bytes"]],
  codecs: {"content":"bytes:string"},
  codecRuntime: reylo.codecRuntime,
  row: (v) => ({ "id": v[0], "content": v[1] }),
  outer: {"order":true,"end":47},
  source: "queries/list_attachments.sql",
  sqlcommenter: true,
  drivers: [reylo.syncSqliteDriver],
}) as Query<listAttachments.Params, listAttachments.Row, "many", "sqlite", listAttachments.QueryError> & QueryColumns<listAttachments.Row> & {
  readonly source: string;
  readonly "~standard": listAttachments.StandardQuery;
};
export declare namespace listAttachments {
  type Params = Record<string, never>;
  type Row = { id: number; content: string | null };
  type QueryError = import("reylo").SqliteQueryError<{}>;
  interface StandardQuery { readonly query: { readonly columns: readonly [{ readonly name: "id"; decode(value: string | number | bigint | Uint8Array): number }, { readonly name: "content"; decode(value: string | number | bigint | Uint8Array): string }] } }
}
