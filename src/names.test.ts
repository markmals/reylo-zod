import { describe, expect, test } from "vitest";

import { Unsupported } from "./diagnostics.ts";
import { camelName, propertyKey, queryStem } from "./names.ts";

describe("camelName", () => {
    // Each pair is a file Reylo 0.13's `generate:typescript` named, and the export it wrote.
    test.each([
        ["get_user", "getUser"],
        ["list-posts", "listPosts"],
        ["getUser2", "getUser2"],
        ["with space", "withSpace"],
        ["__proto__", "proto"],
        ["a__b", "aB"],
        ["ABC_def", "abcDef"],
        ["x.y", "xY"],
        ["_lead", "lead"],
        ["trail_", "trail"],
        ["HTTPServer", "httpServer"],
        ["get_URL_id", "getUrlId"],
        ["snake_123_case", "snake123Case"],
        ["user2name", "user2name"],
        ["user2_name", "user2Name"],
        ["v2API", "v2Api"],
    ])("names %s as Reylo does: %s", (stem, name) => {
        expect(camelName(stem)).toBe(name);
    });

    test.each(["2fa", "ünïcode", "", "___", "a+b"])("refuses %j, as Reylo does", stem => {
        expect(() => camelName(stem)).toThrow(Unsupported);
    });
});

test("queryStem is the file name without .sql", () => {
    expect(queryStem("queries/notes/get_note.sql")).toBe("get_note");
    expect(queryStem("LIST.SQL")).toBe("LIST");
    expect(queryStem("q/x.y.sql")).toBe("x.y");
});

describe("propertyKey", () => {
    test.each([
        ["id", "id"],
        ["$ref", "$ref"],
        ["select", "select"],
        ["constructor", "constructor"],
        ["has space", '"has space"'],
        ['quote"d', '"quote\\"d"'],
        ["1st", '"1st"'],
        ["line\nbreak", '"line\\nbreak"'],
    ])("keys %j as %s", (name, key) => {
        expect(propertyKey(name)).toBe(key);
    });

    test("refuses __proto__, which Zod would assign as the prototype", () => {
        expect(() => propertyKey("__proto__")).toThrow(/__proto__/);
    });
});
