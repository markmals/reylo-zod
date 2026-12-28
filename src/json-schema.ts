import type { TypeContext } from "./sqlite-types.ts";

import { Unsupported } from "./diagnostics.ts";
import { propertyKey } from "./names.ts";
import { INDENT, literals, object, SQLITE_NUMBER, union } from "./zod-source.ts";

// Keywords that describe a schema without saying which values it holds.
const ANNOTATIONS: Readonly<Record<string, true>> = {
    $schema: true,
    title: true,
    description: true,
    $comment: true,
    examples: true,
};

// The keywords reylo-zod expresses: those Reylo writes for JSON a SQLite query builds, and the
// common structure of a JSON Schema cast on a parameter. Any other keyword narrows the values in
// a way the schema would not check, so reylo-zod refuses it.
const EXPRESSED: Readonly<Record<string, true>> = {
    type: true,
    enum: true,
    anyOf: true,
    not: true,
    format: true,
    properties: true,
    required: true,
    additionalProperties: true,
    items: true,
    prefixItems: true,
    minItems: true,
    maxItems: true,
};

type Schema = Readonly<Record<string, unknown>>;

/**
 * The Zod schema of the JSON values a JSON Schema admits, as Reylo hands them to JavaScript.
 * In a result, a number SQLite wrote may be ±Infinity (`9e999`), which `JSON.parse` reads back;
 * in a parameter, an integer also takes a bigint, which Reylo writes as its digits.
 */
export function zodForJsonSchema(schema: unknown, context: TypeContext, path = ""): string {
    return union(alternatives(schema, context, path));
}

function alternatives(schema: unknown, context: TypeContext, path: string): string[] {
    if (schema === true) return ["z.json()"];
    if (schema === false) return ["z.never()"];
    if (typeof schema !== "object" || schema === null || Array.isArray(schema)) {
        throw new Unsupported(`${at(path)} holds ${JSON.stringify(schema)}, not a JSON Schema`);
    }
    const keywords = schema as Schema;
    const structural = Object.keys(keywords).filter(keyword => ANNOTATIONS[keyword] !== true);
    const unexpressed = structural.find(keyword => EXPRESSED[keyword] !== true);
    if (unexpressed !== undefined) {
        throw new Unsupported(
            `the JSON Schema keyword ${JSON.stringify(unexpressed)} at ${at(path)}, which reylo-zod does not express`,
        );
    }
    if (keywords.format !== undefined && keywords.format !== "int64") {
        throw new Unsupported(
            `the JSON Schema format ${JSON.stringify(keywords.format)} at ${at(path)}, which reylo-zod does not check`,
        );
    }
    if (keywords.not !== undefined) {
        if (!isEmptyObject(keywords.not) || structural.length > 1) {
            throw new Unsupported(`a "not" other than {"not": {}} at ${at(path)}`);
        }
        return ["z.never()"];
    }
    const types: unknown[] =
        typeof keywords.type === "string"
            ? [keywords.type]
            : Array.isArray(keywords.type)
              ? keywords.type
              : [];
    // Reylo checks every keyword of a schema: an enum's values must also have its type, and an
    // anyOf beside other keywords narrows each alternative, which reylo-zod does not express.
    if (Array.isArray(keywords.enum)) {
        alone(structural, ["enum", "type", "format"], path);
        return [enumeration(keywords.enum, types, path)];
    }
    if (Array.isArray(keywords.anyOf)) {
        alone(structural, ["anyOf"], path);
        return keywords.anyOf.flatMap((member: unknown, index) =>
            alternatives(member, context, `${path}/anyOf/${index}`),
        );
    }
    if (types.length === 0) {
        const constraint = structural.find(keyword => keyword !== "format");
        if (constraint !== undefined) {
            throw new Unsupported(`"${constraint}" without a "type" at ${at(path)}`);
        }
        return ["z.json()"];
    }
    // Reylo's parameter type for ["integer", "number"] is the integer's, number | bigint.
    const wholeAndAny =
        context.mode === "param" && types.includes("integer") && types.includes("number");
    return types.map(kind =>
        wholeAndAny && (kind === "integer" || kind === "number")
            ? "z.union([z.number(), z.int64()])"
            : typed(kind, keywords, context, path),
    );
}

function alone(keywords: readonly string[], allowed: readonly string[], path: string): void {
    const beside = keywords.find(keyword => !allowed.includes(keyword));
    if (beside !== undefined) {
        throw new Unsupported(
            `"${String(allowed[0])}" beside "${beside}" at ${at(path)}, which reylo-zod does not express`,
        );
    }
}

/**
 * The JSON type of a JSON Schema `type`, as Reylo's validator tells them apart. Reylo writes a
 * bigint parameter as its digits, within SQLite's 64-bit integers.
 */
function typed(kind: unknown, schema: Schema, context: TypeContext, path: string): string {
    switch (kind) {
        case "string":
            return "z.string()";
        case "integer":
            return context.mode === "param" ? "z.union([z.int(), z.int64()])" : "z.int()";
        case "number":
            return context.mode === "param" ? "z.number()" : SQLITE_NUMBER;
        case "boolean":
            return "z.boolean()";
        case "null":
            return "z.null()";
        case "array":
            return array(schema, context, path);
        case "object":
            return record(schema, context, path);
    }
    throw new Unsupported(`the JSON Schema type ${JSON.stringify(kind)} at ${at(path)}`);
}

/** The enum's values, less those its `type` refuses, since Reylo's validator checks both. */
function enumeration(values: readonly unknown[], types: readonly unknown[], path: string): string {
    const unsupported = values.find(
        value =>
            value !== null &&
            typeof value !== "string" &&
            typeof value !== "boolean" &&
            !(typeof value === "number" && Number.isFinite(value)),
    );
    if (unsupported !== undefined) {
        throw new Unsupported(
            `the enum value ${JSON.stringify(unsupported)} at ${at(path)}: reylo-zod lists strings, numbers, booleans and null`,
        );
    }
    const kept = values.filter(
        value => types.length === 0 || types.some(type => holds(type, value)),
    );
    const present = kept.filter(value => value !== null) as (string | number | boolean)[];
    if (present.length === 0) return kept.length > 0 ? "z.null()" : "z.never()";
    const schema = literals(present);
    return present.length < kept.length ? `${schema}.nullable()` : schema;
}

function holds(type: unknown, value: unknown): boolean {
    switch (type) {
        case "null":
            return value === null;
        case "number":
            return typeof value === "number";
        case "integer":
            return Number.isInteger(value);
        default:
            return value !== null && typeof value === type;
    }
}

function array(schema: Schema, context: TypeContext, path: string): string {
    const { prefixItems: prefix, items } = schema;
    const min = count(schema.minItems, "minItems", path) ?? 0;
    const max = count(schema.maxItems, "maxItems", path);
    if (prefix === undefined) {
        if (items === false) {
            if (min > 0) throw new Unsupported(`an array at ${at(path)} that holds no value`);
            return "z.tuple([])";
        }
        const element = zodForJsonSchema(items ?? true, context, `${path}/items`);
        return `z.array(${element})${min > 0 ? `.min(${min})` : ""}${max === undefined ? "" : `.max(${max})`}`;
    }
    if (!Array.isArray(prefix)) throw new Unsupported(`"prefixItems" at ${at(path)} is no list`);
    const fixed = items === false;
    if (
        min > prefix.length ||
        (fixed ? max !== undefined && max !== prefix.length : max !== undefined)
    ) {
        throw new Unsupported(
            `a tuple at ${at(path)} whose minItems or maxItems reylo-zod does not express`,
        );
    }
    const elements = prefix.map((element: unknown, index) => {
        const schema = zodForJsonSchema(element, context, `${path}/prefixItems/${index}`);
        return index < min ? schema : `${schema}.exactOptional()`;
    });
    const rest = fixed ? "" : `, ${zodForJsonSchema(items ?? true, context, `${path}/items`)}`;
    return `z.tuple([${elements.join(", ")}]${rest})`;
}

function count(value: unknown, keyword: string, path: string): number | undefined {
    if (value === undefined) return undefined;
    if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) {
        throw new Unsupported(`"${keyword}" at ${at(path)} is ${JSON.stringify(value)}`);
    }
    return value;
}

function record(schema: Schema, context: TypeContext, path: string): string {
    const properties = schema.properties ?? {};
    const required = schema.required ?? [];
    const extra = schema.additionalProperties;
    if (typeof properties !== "object" || properties === null || Array.isArray(properties)) {
        throw new Unsupported(`"properties" at ${at(path)} is no object`);
    }
    const keys = Object.keys(properties);
    if (!Array.isArray(required) || required.some(key => !keys.includes(key))) {
        throw new Unsupported(`"required" at ${at(path)} names a key "properties" does not`);
    }
    if (extra !== undefined && extra !== true && extra !== false) {
        if (keys.length > 0) {
            throw new Unsupported(
                `"additionalProperties" beside "properties" at ${at(path)}, which reylo-zod does not express`,
            );
        }
        return `z.record(z.string(), ${zodForJsonSchema(extra, context, `${path}/additionalProperties`)})`;
    }
    if (keys.length === 0 && extra !== false) return "z.record(z.string(), z.json())";
    const inner: TypeContext = { ...context, indent: context.indent + INDENT };
    const fields = keys.map(key => {
        const value = (properties as Schema)[key];
        const schema = zodForJsonSchema(value, inner, `${path}/properties/${pointer(key)}`);
        return `${propertyKey(key)}: ${required.includes(key) ? schema : `${schema}.exactOptional()`}`;
    });
    return object(extra === false ? "strictObject" : "looseObject", fields, context.indent);
}

function isEmptyObject(value: unknown): boolean {
    return typeof value === "object" && value !== null && Object.keys(value).length === 0;
}

function at(path: string): string {
    return path === "" ? "the schema's root" : JSON.stringify(path);
}

function pointer(key: string): string {
    return key.replaceAll("~", "~0").replaceAll("/", "~1");
}
