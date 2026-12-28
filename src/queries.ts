import type { QueryEntry } from "reylo/generator";

import type { Region } from "./module.ts";
import type { BytesCodec, Mode, Slot } from "./sqlite-types.ts";

import { attempt } from "./diagnostics.ts";
import { quoted } from "./module.ts";
import { propertyKey } from "./names.ts";
import { zodForSlot } from "./sqlite-types.ts";
import { INDENT, object } from "./zod-source.ts";

interface NamedSlot extends Slot {
    readonly name: string;
    readonly optional?: true;
}

/**
 * A query's `Params`, `Row` and `Result` schemas. `Result` is what `.run()` returns: the row, a
 * row or null, a list of rows, or nothing. A missing row is that null, never a nullable column.
 */
export function renderQuery(
    query: QueryEntry,
    base: string,
    bytes: BytesCodec,
    problems: string[],
    warnings: string[],
): Region {
    const { file, descriptor } = query;
    const { cardinality } = descriptor.result;
    if (descriptor.kind === undefined)
        problems.push(`${file}: Reylo could not parse the statement`);
    for (const diagnostic of descriptor.diagnostics)
        problems.push(`${file}: ${diagnostic.message}`);
    const columns = lastOfEachName(descriptor.result.columns);
    if (columns.length < descriptor.result.columns.length) {
        warnings.push(
            `${file}: the result has columns of one name, and, as in Reylo's rows, the last of them wins`,
        );
    }
    if (cardinality === "none" ? columns.length > 0 : columns.length === 0) {
        problems.push(
            `${file}: a result of cardinality ${cardinality} with ${columns.length} columns`,
        );
    }
    const path = quoted(file);
    const lines = [
        `/** The parameters ${path} takes. */`,
        `export const ${base}Params = ${shape(file, "parameter", descriptor.params, "param", bytes, problems)};`,
    ];
    if (cardinality === "none") {
        lines.push(
            `/** What \`.run()\` returns for ${path}: nothing, since it returns no rows. */`,
            `export const ${base}Result = z.void();`,
        );
    } else {
        lines.push(
            `/** A row ${path} returns. */`,
            `export const ${base}Row = ${shape(file, "column", columns, "result", bytes, problems)};`,
            `/** What \`.run()\` returns for ${path}: ${RETURNS[cardinality]}. */`,
            `export const ${base}Result = ${result(`${base}Row`, cardinality)};`,
        );
    }
    return { kind: "query", key: file, text: lines.join("\n") };
}

const RETURNS = {
    one: "its one row",
    at_most_one: "its row, or null when no row matches",
    many: "its rows",
} as const;

function result(row: string, cardinality: keyof typeof RETURNS): string {
    if (cardinality === "one") return row;
    return cardinality === "at_most_one" ? `${row}.nullable()` : `z.array(${row})`;
}

/**
 * The object of a query's parameters or row. A parameter that takes null may also be left out,
 * which Reylo binds as NULL; a column is always there.
 */
function shape(
    file: string,
    what: "parameter" | "column",
    slots: readonly NamedSlot[],
    mode: Mode,
    bytes: BytesCodec,
    problems: string[],
): string {
    const fields = slots.flatMap(slot => {
        const where = `${file}: ${what} ${JSON.stringify(slot.name)}`;
        const field = attempt(problems, where, () => {
            const schema = zodForSlot(slot, { mode, bytes, indent: INDENT });
            const omittable =
                mode === "param" && (slot.nullable === true || slot.optional === true);
            return `${propertyKey(slot.name)}: ${omittable ? `${schema}.exactOptional()` : schema}`;
        });
        return field === undefined ? [] : [field];
    });
    return object("strictObject", fields, "");
}

function lastOfEachName<T extends { readonly name: string }>(items: readonly T[]): T[] {
    const last = new Map(items.map((item, index) => [item.name, index]));
    return items.filter((item, index) => last.get(item.name) === index);
}
