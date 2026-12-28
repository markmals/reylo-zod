/**
 * Builders for the Zod source text reylo-zod writes. Names and values reach the output only
 * through `JSON.stringify` or a number checked against a pattern, never as raw text.
 */

export const INDENT = "  ";

/** A number SQLite holds: any double but NaN, which SQLite stores as NULL. */
export const SQLITE_NUMBER = "sqliteNumber";
/** A BLOB as Reylo reads and binds it by default. */
export const SQLITE_BLOB = "sqliteBlob";

/** Module-level schemas the output defines once when a schema uses them, in this order. */
export const HELPERS: readonly { readonly name: string; readonly lines: readonly string[] }[] = [
    {
        name: SQLITE_NUMBER,
        lines: [
            "/** A number SQLite holds: any double but NaN, which SQLite stores as NULL. */",
            `const ${SQLITE_NUMBER} = z.union([z.number(), z.literal([Infinity, -Infinity])]);`,
        ],
    },
    {
        name: SQLITE_BLOB,
        lines: [
            "/** A BLOB, as Reylo reads and binds one. */",
            `const ${SQLITE_BLOB} = z.custom<Uint8Array>((value) => value instanceof Uint8Array, "Expected a Uint8Array");`,
        ],
    },
];

export type ObjectKind = "strictObject" | "looseObject";

/**
 * `z.strictObject({ … })` with one field per line. Each field is already `key: schema`, and
 * `indent` is the indentation of the line the object starts on.
 */
export function object(kind: ObjectKind, fields: readonly string[], indent: string): string {
    if (fields.length === 0) return `z.${kind}({})`;
    const inner = indent + INDENT;
    return `z.${kind}({\n${fields.map(field => `${inner}${field},`).join("\n")}\n${indent}})`;
}

/**
 * One schema for several alternatives, each kept once and in order. A null alternative becomes
 * `.nullable()`, and a whole number beside any number adds nothing.
 */
export function union(members: readonly string[]): string {
    const unique = [...new Set(members)];
    const numbers = unique.includes("z.number()") || unique.includes(SQLITE_NUMBER);
    const rest = unique.filter(
        member => member !== "z.null()" && !(numbers && member === "z.int()"),
    );
    if (rest.length === 0) return "z.null()";
    const schema = rest.length === 1 ? String(rest[0]) : `z.union([${rest.join(", ")}])`;
    return unique.includes("z.null()") ? `${schema}.nullable()` : schema;
}

/** A schema of exactly the given values: `z.enum` when they are all strings. */
export function literals(values: readonly (string | number | boolean | bigint)[]): string {
    const text = values.map(literal);
    if (values.length === 1) return `z.literal(${text[0]})`;
    if (values.every(value => typeof value === "string")) return `z.enum([${text.join(", ")}])`;
    return `z.literal([${text.join(", ")}])`;
}

function literal(value: string | number | boolean | bigint): string {
    if (typeof value === "string") return JSON.stringify(value);
    if (typeof value === "bigint") return `${value}n`;
    if (Object.is(value, -0)) return "-0";
    return String(value);
}
