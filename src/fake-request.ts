// Builders of `generate` requests for the tests, in the shapes Reylo 0.13 sends for SQLite.
import type {
    Field,
    GenerateParams,
    Param,
    QueryEntry,
    SchemaColumn,
    SchemaTable,
    Type,
} from "reylo/generator";

const STRING: Type = { kind: "string", encoding: "UTF-8", ill_formed: true };

/** A column of a table that is not STRICT: its storage classes, labeled with the declared type. */
export function loose(
    declared: string,
    members: readonly Type[] = [STRING, { kind: "bytes" }],
): Type {
    return { kind: "union", members: [...members], label: declared };
}

export const TEXT: Type = loose("TEXT");
export const INTEGER: Type = { kind: "integer", bits: 64 };

export function table(
    name: string,
    columns: readonly SchemaColumn[],
    kind: SchemaTable["kind"] = "table",
): SchemaTable {
    return { name, kind, columns: [...columns] };
}

export function query(
    file: string,
    {
        params = [],
        columns = [],
        cardinality = columns.length === 0 ? "none" : "many",
    }: {
        params?: readonly Param[];
        columns?: readonly Field[];
        cardinality?: "one" | "at_most_one" | "many" | "none";
    },
): QueryEntry {
    return {
        file,
        raw: "",
        descriptor: {
            $schema: "https://reylo.dev/typedefs/preview.json",
            dialect: { name: "sqlite", version: "3.53.4" },
            sql: "",
            kind: columns.length === 0 ? "insert" : "select",
            params: [...params],
            result: { kind: "table", cardinality, columns: [...columns] },
            diagnostics: [],
        },
        text: { strings: [""], slots: [] },
        bind: { by: "position", order: [] },
    };
}

export function request({
    tables = [],
    queries = [],
    scoped,
    version = "0.13.0",
}: {
    tables?: readonly SchemaTable[];
    queries?: readonly QueryEntry[];
    scoped?: true;
    version?: string;
}): GenerateParams {
    return {
        version,
        dialect: { name: "sqlite", version: "3.53.4" },
        root: "/project",
        ...(scoped === undefined ? {} : { scoped }),
        schema: {
            dialect: { name: "sqlite", version: "3.53.4" },
            default_schema: "main",
            tables: [...tables],
        },
        queries: [...queries],
    };
}
