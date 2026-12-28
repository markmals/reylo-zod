import { describe, expect, test } from "vitest";

import type { TypeContext } from "./sqlite-types.ts";

import { Unsupported } from "./diagnostics.ts";
import { zodForJsonSchema } from "./json-schema.ts";

const result: TypeContext = { mode: "result", bytes: "Uint8Array", indent: "" };
const param: TypeContext = { ...result, mode: "param" };
const draft = "https://json-schema.org/draft/2020-12/schema";

describe("JSON a SQLite query builds", () => {
    test("json_object(…) is a strict object, its integers whole and its numbers any double", () => {
        const schema = {
            $schema: draft,
            type: "object",
            properties: {
                total: { type: "integer", format: "int64" },
                score: { type: ["number", "null"] },
                either: {
                    anyOf: [{ anyOf: [{ type: "integer" }, { type: "number" }] }, { type: "null" }],
                },
                pair: {
                    type: "array",
                    prefixItems: [{ type: "integer" }, { type: "string" }],
                    items: false,
                    minItems: 2,
                    maxItems: 2,
                },
                any: {},
            },
            required: ["total", "score", "either", "pair", "any"],
            additionalProperties: false,
        };
        expect(zodForJsonSchema(schema, result)).toBe(
            [
                "z.strictObject({",
                "  total: z.int(),",
                "  score: sqliteNumber.nullable(),",
                "  either: sqliteNumber.nullable(),",
                "  pair: z.tuple([z.int(), z.string()]),",
                "  any: z.json(),",
                "})",
            ].join("\n"),
        );
    });

    test.each([
        [{ type: "array", items: false, minItems: 0, maxItems: 0 }, "z.tuple([])"],
        [
            { type: "object", properties: {}, required: [], additionalProperties: false },
            "z.strictObject({})",
        ],
        [
            {
                type: "object",
                properties: {},
                required: [],
                additionalProperties: { type: "integer" },
            },
            "z.record(z.string(), z.int())",
        ],
        [{ type: "array", items: { type: "string" } }, "z.array(z.string())"],
        [{ enum: ["a", "b", null] }, 'z.enum(["a", "b"]).nullable()'],
        [{ enum: [1, true] }, "z.literal([1, true])"],
        [true, "z.json()"],
        [false, "z.never()"],
        [{ not: {} }, "z.never()"],
    ])("%j is %s", (schema, zod) => {
        expect(zodForJsonSchema(schema, result)).toBe(zod);
    });
});

describe("JSON Schema casts on parameters", () => {
    test("an integer takes a bigint SQLite holds too, and a number is finite", () => {
        expect(zodForJsonSchema({ type: "integer" }, param)).toBe("z.union([z.int(), z.int64()])");
        expect(zodForJsonSchema({ type: "number" }, param)).toBe("z.number()");
        expect(zodForJsonSchema({ type: ["integer", "number"] }, param)).toBe(
            "z.union([z.number(), z.int64()])",
        );
    });

    test.each([
        [{ type: "string", enum: [1, "a"] }, 'z.literal("a")'],
        [{ type: "integer", enum: [1, 1.5, null] }, "z.literal(1)"],
        [{ type: ["integer", "null"], enum: [1, null, "x"] }, "z.literal(1).nullable()"],
        [{ type: "object", enum: [null] }, "z.never()"],
    ])("an enum keeps the values its type holds, as Reylo checks both: %j", (schema, zod) => {
        expect(zodForJsonSchema(schema, param)).toBe(zod);
    });

    test("an object without additionalProperties: false keeps other keys", () => {
        expect(
            zodForJsonSchema({ type: "object", properties: { x: { type: "string" } } }, param),
        ).toBe("z.looseObject({\n  x: z.string().exactOptional(),\n})");
        expect(zodForJsonSchema({ type: "object" }, param)).toBe("z.record(z.string(), z.json())");
    });

    test("a tuple's elements past minItems may be left off, and items is the rest", () => {
        const schema = {
            type: "array",
            prefixItems: [{ type: "string" }, { type: "boolean" }],
            minItems: 1,
            items: { type: "null" },
        };
        expect(zodForJsonSchema(schema, param)).toBe(
            "z.tuple([z.string(), z.boolean().exactOptional()], z.null())",
        );
    });

    test("array bounds carry over", () => {
        expect(
            zodForJsonSchema(
                { type: "array", items: { type: "string" }, minItems: 1, maxItems: 3 },
                param,
            ),
        ).toBe("z.array(z.string()).min(1).max(3)");
    });
});

describe("refusals name the keyword and where it is", () => {
    test.each([
        [{ type: "string", minLength: 1 }, /"minLength" at the schema's root/],
        [
            { type: "object", properties: { a: { type: "string", pattern: "^a" } } },
            /"pattern" at "\/properties\/a"/,
        ],
        [{ type: "string", format: "email" }, /format "email"/],
        [{ $ref: "#/$defs/a" }, /"\$ref"/],
        [{ oneOf: [{ type: "string" }] }, /"oneOf"/],
        [{ enum: [{ a: 1 }] }, /enum value/],
        [{ type: "object", properties: {}, required: ["a"] }, /"required"/],
        [
            { type: "object", properties: { a: {} }, additionalProperties: { type: "string" } },
            /beside "properties"/,
        ],
        [{ type: "array", prefixItems: [{}], items: {}, maxItems: 3 }, /minItems or maxItems/],
        [{ type: "array", items: false, minItems: 1 }, /holds no value/],
        [{ type: "object", anyOf: [{ required: ["a"] }] }, /"anyOf" beside "type"/],
        [{ enum: ["a"], properties: {} }, /"enum" beside "properties"/],
        [{ properties: { a: {} } }, /without a "type"/],
        [{ type: "date" }, /type "date"/],
        [{ not: { type: "string" } }, /"not"/],
        ["object", /not a JSON Schema/],
    ])("%j", (schema, message) => {
        expect(() => zodForJsonSchema(schema, result)).toThrow(Unsupported);
        expect(() => zodForJsonSchema(schema, result)).toThrow(message);
    });
});
