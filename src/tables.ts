import type { SchemaColumn, SchemaTable } from "reylo/generator";

import type { Region } from "./module.ts";
import type { BytesCodec } from "./sqlite-types.ts";

import { attempt } from "./diagnostics.ts";
import { quoted } from "./module.ts";
import { propertyKey } from "./names.ts";
import { zodForSlot } from "./sqlite-types.ts";
import { INDENT, object } from "./zod-source.ts";

interface Column {
    readonly column: SchemaColumn;
    readonly key: string;
    readonly schema: string;
}

/**
 * A table's `Select`, `Insert` and `Update` schemas, and a view's `Select`. All three hold the
 * values a query of the column returns, so a row read from the table can be written back: a
 * BOOLEAN column is a boolean in each, though a parameter written to it takes a number too.
 */
export function renderTable(
    table: SchemaTable,
    base: string,
    bytes: BytesCodec,
    problems: string[],
): Region {
    const columns = table.columns.flatMap((column): Column[] => {
        const where = `table ${JSON.stringify(table.name)}: column ${JSON.stringify(column.name)}`;
        const field = attempt(problems, where, () => ({
            key: propertyKey(column.name),
            schema: zodForSlot(column, { mode: "result", bytes, indent: INDENT }),
        }));
        return field === undefined ? [] : [{ column, ...field }];
    });
    const name = quoted(table.name);
    const select = columns.map(({ key, schema }) => `${key}: ${schema}`);
    const lines = [
        `/** A row of ${table.kind === "table" ? "table" : "view"} ${name}, as a query of its columns returns it. */`,
        `export const ${base}Select = ${object("strictObject", select, "")};`,
    ];
    if (table.kind === "table") {
        // A generated column takes no value, and SQLite writes NULL into a column left out.
        const writable = columns.filter(({ column }) => column.readonly !== true);
        const insert = writable.map(({ column, key, schema }) =>
            column.has_default === true || column.nullable === true
                ? `${key}: ${schema}.exactOptional()`
                : `${key}: ${schema}`,
        );
        const update = writable.map(({ key, schema }) => `${key}: ${schema}.exactOptional()`);
        lines.push(
            `/** A row to insert into table ${name}: a column with a default, or one that takes NULL, may be left out. */`,
            `export const ${base}Insert = ${object("strictObject", insert, "")};`,
            `/** Changes to a row of table ${name}: a column left out keeps its value, and null clears a column that takes NULL. */`,
            `export const ${base}Update = ${object("strictObject", update, "")};`,
        );
    }
    return { kind: "table", key: table.name, text: lines.join("\n") };
}
