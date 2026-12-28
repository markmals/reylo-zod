import type { Type } from "reylo/generator";

import { Unsupported } from "./diagnostics.ts";
import { zodForJsonSchema } from "./json-schema.ts";
import { propertyKey } from "./names.ts";
import { INDENT, literals, object, SQLITE_BLOB, SQLITE_NUMBER } from "./zod-source.ts";

/**
 * Which side of `.run()` a schema stands on. A `result` holds what Reylo decodes a column into;
 * a `param` holds what Reylo binds, which is wider for some types (a BIGINT takes a number too).
 */
export type Mode = "result" | "param";

/** How Reylo represents a BLOB: `js.codecs.bytes` in `.reylo.yaml`. */
export type BytesCodec = "Uint8Array" | "string";

export interface TypeContext {
    readonly mode: Mode;
    readonly bytes: BytesCodec;
    /** The indentation of the line the schema starts on. */
    readonly indent: string;
}

/** A slot of Reylo's type defs: a type, and whether it may be null. */
export interface Slot {
    readonly type: Type;
    readonly nullable?: true;
}

const DESCRIPTIVE = ["kind", "label", "comment", "title", "ext"];

// Each kind's fields reylo-zod reads, beside the descriptive ones. A field outside this list
// narrows or widens the type in a way reylo-zod does not express, so it refuses the type.
const FIELDS: Readonly<Record<string, readonly string[]>> = {
    boolean: [],
    integer: ["bits"],
    float: ["exponent_bits", "mantissa_bits", "infinity"],
    string: ["encoding", "ill_formed", "format", "media_type"],
    bytes: ["media_type"],
    enum: ["type", "values"],
    literal: ["type", "value", "name"],
    json: ["schema"],
    union: ["members"],
    struct: ["fields"],
    array: ["element"],
    unknown: [],
    never: [],
};

// The type defs' other kinds, which Reylo's SQLite analysis never writes.
const NOT_SQLITE: Readonly<Record<string, true>> = {
    decimal: true,
    uuid: true,
    date: true,
    time: true,
    datetime: true,
    instant: true,
    zoned_datetime: true,
    duration: true,
    tuple: true,
    map: true,
    table: true,
    intersection: true,
    tagged_union: true,
    ref: true,
    range: true,
    multirange: true,
    geometry: true,
    xml: true,
    null: true,
    opaque: true,
};

/** The Zod schema of a slot: its type, and `.nullable()` where it may be null. */
export function zodForSlot(slot: Slot, context: TypeContext): string {
    const schema = zodForType(slot.type, context);
    return slot.nullable === true && schema !== "z.unknown()" ? `${schema}.nullable()` : schema;
}

/** The Zod schema of a type on SQLite, as Reylo's JavaScript runtime reads or binds its values. */
export function zodForType(type: Type, context: TypeContext): string {
    checkFields(type);
    switch (type.kind) {
        case "boolean":
            return context.mode === "param" ? "z.union([z.boolean(), z.number()])" : "z.boolean()";
        case "integer":
            return integer(isWide(type.label), context.mode);
        case "float":
            if (type.exponent_bits !== 11 || type.mantissa_bits !== 52) {
                throw new Unsupported(
                    `a float of ${type.exponent_bits} exponent and ${type.mantissa_bits} mantissa bits, which SQLite has none of`,
                );
            }
            return type.infinity === true ? SQLITE_NUMBER : "z.number()";
        case "string":
            return "z.string()";
        case "bytes":
            return context.bytes === "string" ? "z.base64()" : SQLITE_BLOB;
        case "enum":
            return enumeration(
                type.type,
                type.values.map(value => value.value),
                context,
            );
        case "literal":
            return enumeration(type.type, [type.value], context);
        case "json":
            return type.schema === undefined ? "z.json()" : zodForJsonSchema(type.schema, context);
        case "union":
            if (type.label === undefined) {
                throw new Unsupported(
                    "a union with no declared type, which Reylo's SQLite analysis does not write",
                );
            }
            return declared(type.label, context);
        case "struct":
            if (context.mode === "param") return row(type.fields, context);
            break;
        case "array":
            if (context.mode === "param" && type.element.type.kind === "struct") {
                if (type.element.nullable === true) {
                    throw new Unsupported("a rows(…) parameter whose rows may be null");
                }
                return `z.array(${row(type.element.type.fields, context)}).readonly()`;
            }
            break;
        case "unknown":
            return "z.unknown()";
        case "never":
            return "z.never()";
    }
    throw new Unsupported(
        `Reylo's ${type.kind} type, which does not occur on SQLite where reylo-zod reads it`,
    );
}

function checkFields(type: Type): void {
    const kind: unknown = type.kind;
    if (typeof kind !== "string" || (FIELDS[kind] === undefined && NOT_SQLITE[kind] !== true)) {
        throw new Unsupported(
            `the type kind ${JSON.stringify(kind)}, which is not in the type defs of Reylo 0.13 that reylo-zod reads`,
        );
    }
    const known = FIELDS[kind];
    if (known === undefined) return;
    const unread = Object.keys(type).find(
        field => !DESCRIPTIVE.includes(field) && !known.includes(field),
    );
    if (unread !== undefined) {
        throw new Unsupported(
            `the ${kind} type's field ${JSON.stringify(unread)}, which reylo-zod does not express`,
        );
    }
}

// SQLite's BIGINT family, which Reylo reads as a JavaScript bigint (its `sqliteWide`).
function isWide(declared: string | undefined): boolean {
    const base = (declared ?? "").split("(")[0]?.trim().toLowerCase().split(/\s+/).join(" ");
    return base === "bigint" || base === "int8" || base === "unsigned big int";
}

function integer(wide: boolean, mode: Mode): string {
    if (!wide) return "z.int()";
    return mode === "param" ? "z.union([z.int(), z.int64()])" : "z.int64()";
}

/**
 * A column outside a STRICT table, whose union of storage classes carries the declared type as
 * its label. Reylo reads it by the declared type's affinity and refuses a value of another kind
 * at run time, so the schema holds the decoded value alone, never a BLOB in a TEXT column.
 */
function declared(label: string, context: TypeContext): string {
    const param = context.mode === "param";
    if (/^bool(ean)?$/i.test(label.trim())) {
        return param ? "z.union([z.boolean(), z.number()])" : "z.boolean()";
    }
    const upper = label.toUpperCase();
    if (upper.includes("INT")) return isWide(label) ? integer(true, context.mode) : SQLITE_NUMBER;
    if (upper.includes("CHAR") || upper.includes("CLOB") || upper.includes("TEXT")) {
        return "z.string()";
    }
    if (upper.includes("BLOB") || upper.trim() === "") {
        return context.bytes === "string" ? "z.base64()" : SQLITE_BLOB;
    }
    if (upper.includes("REAL") || upper.includes("FLOA") || upper.includes("DOUB")) {
        return SQLITE_NUMBER;
    }
    return param
        ? `z.union([${SQLITE_NUMBER}, z.string(), z.boolean()])`
        : `z.union([${SQLITE_NUMBER}, z.string()])`;
}

/**
 * One of a list of values. Reylo types an integer or boolean parameter by its base type, so a
 * parameter compared with `CASE … THEN 1 ELSE 2 END` takes any integer, as Reylo's own does.
 */
function enumeration(base: Type, values: readonly string[], context: TypeContext): string {
    checkFields(base);
    switch (base.kind) {
        case "string":
            return literals(values);
        case "boolean":
            if (context.mode === "param") return zodForType(base, context);
            return literals(values.map(value => booleanValue(value)));
        case "integer":
            if (context.mode === "param") return zodForType(base, context);
            return isWide(base.label)
                ? literals(values.map(value => BigInt(integerText(value))))
                : literals(values.map(value => safeInteger(value)));
        case "float":
            return literals(values.map(value => finiteNumber(value)));
    }
    throw new Unsupported(`a list of ${base.kind} values, which reylo-zod does not express`);
}

function booleanValue(text: string): boolean {
    if (text === "true") return true;
    if (text === "false") return false;
    throw new Unsupported(`the boolean value ${JSON.stringify(text)}`);
}

function integerText(text: string): string {
    if (!/^-?\d+$/.test(text)) throw new Unsupported(`the integer value ${JSON.stringify(text)}`);
    return text;
}

function safeInteger(text: string): number {
    const value = Number(integerText(text));
    if (!Number.isSafeInteger(value)) {
        throw new Unsupported(`the integer value ${text}, past what a JavaScript number holds`);
    }
    return value;
}

function finiteNumber(text: string): number {
    const value = /^-?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(text) ? Number(text) : NaN;
    if (!Number.isFinite(value)) throw new Unsupported(`the number value ${JSON.stringify(text)}`);
    return value;
}

/**
 * A `row(…)` parameter, or one element of `rows(…)`: Reylo writes a member left out as the
 * column's default, so an optional member is `exactOptional`, apart from one that takes null.
 */
function row(fields: readonly unknown[], context: TypeContext): string {
    const inner: TypeContext = { ...context, indent: context.indent + INDENT };
    const entries = fields.map(field => {
        const member = field as { name?: unknown; type: Type; nullable?: true; optional?: true };
        if (typeof member.name !== "string") {
            throw new Unsupported("a row member matched by a pattern rather than named");
        }
        const schema = zodForSlot(member, inner);
        return `${propertyKey(member.name)}: ${member.optional === true ? `${schema}.exactOptional()` : schema}`;
    });
    return object("strictObject", entries, context.indent);
}
