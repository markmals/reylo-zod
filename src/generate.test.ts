import type { GenerateParams, Type } from "reylo/generator";

import { describe, expect, test } from "vitest";

import { INTEGER, loose, query, request, table, TEXT } from "./fake-request.ts";
import { generateSchemas, ReyloZodError } from "./index.ts";
import { HEADER } from "./module.ts";

function problems(run: () => unknown): readonly string[] {
    try {
        run();
    } catch (error) {
        if (error instanceof ReyloZodError) return error.problems;
        throw error;
    }
    throw new Error("expected a ReyloZodError");
}

const notes = table("notes", [
    { name: "id", type: TEXT, nullable: true },
    { name: "title", type: TEXT },
    { name: "body", type: TEXT, has_default: true, default_sql: "''" },
    {
        name: "title_upper",
        type: TEXT,
        nullable: true,
        has_default: true,
        generated: "virtual",
        readonly: true,
    },
]);
const getNote = query("queries/get_note.sql", {
    params: [{ name: "id", type: { kind: "string" } }],
    columns: [
        { name: "id", type: TEXT },
        { name: "title", type: TEXT },
    ],
    cardinality: "at_most_one",
});

describe("the request", () => {
    test("comes from Reylo 0.13, whose preview protocol this release reads", () => {
        expect(problems(() => generateSchemas(request({ version: "0.14.0" })))).toEqual([
            expect.stringMatching(/Reylo 0\.14\.0 sent this request.*Reylo 0\.13\.x/),
        ]);
    });

    test("is about SQLite", () => {
        const postgres = { ...request({}), dialect: { name: "postgres", version: "18.6" } };
        expect(problems(() => generateSchemas(postgres))).toEqual([
            expect.stringMatching(/database is postgres/),
        ]);
    });

    test("has the shape reylo-zod reads, and every way it does not is reported", () => {
        const broken = {
            ...request({}),
            scoped: false,
            schema: { tables: [{ name: "t", kind: "table", columns: [{ name: "c" }] }] },
            queries: [
                {
                    file: "q.sql",
                    descriptor: {
                        params: [],
                        result: { cardinality: "some", columns: [] },
                        diagnostics: [],
                    },
                },
            ],
        } as unknown as GenerateParams;
        expect(problems(() => generateSchemas(broken))).toEqual([
            expect.stringMatching(/"scoped" is false/),
            expect.stringMatching(/table "t": its columns are not named and typed/),
            expect.stringMatching(/q\.sql: its result's cardinality is "some"/),
        ]);
    });
});

describe("types reylo-zod refuses rather than widen", () => {
    test("collects every refusal of one run, each where it is", () => {
        const column = (name: string, type: Type) => ({ name, type });
        const found = problems(() =>
            generateSchemas(
                request({
                    tables: [
                        table("odd", [
                            column("__proto__", TEXT),
                            column("at", { kind: "instant" }),
                        ]),
                    ],
                    queries: [
                        query("q/a.sql", {
                            params: [
                                { name: "p", type: { kind: "string", pattern: "^a" } as Type },
                            ],
                            columns: [
                                column("u", {
                                    kind: "union",
                                    members: [INTEGER, { kind: "string" }],
                                }),
                                column("w", { kind: "wavelet" } as unknown as Type),
                                column("f", { kind: "float", exponent_bits: 8, mantissa_bits: 23 }),
                            ],
                        }),
                    ],
                }),
            ),
        );
        expect(found).toEqual([
            expect.stringMatching(
                /^table "odd": column "__proto__": Zod cannot hold a key named "__proto__"/,
            ),
            expect.stringMatching(
                /^table "odd": column "at": Reylo's instant type, which does not occur on SQLite/,
            ),
            expect.stringMatching(/^q\/a\.sql: parameter "p": the string type's field "pattern"/),
            expect.stringMatching(/^q\/a\.sql: column "u": a union with no declared type/),
            expect.stringMatching(
                /^q\/a\.sql: column "w": the type kind "wavelet", which is not in the type defs of Reylo 0\.13/,
            ),
            expect.stringMatching(
                /^q\/a\.sql: column "f": a float of 8 exponent and 23 mantissa bits/,
            ),
        ]);
    });

    test("reports a descriptor of a shape it cannot read, rather than crash", () => {
        const odd = query("q/a.sql", {
            columns: [{ name: "e", type: { kind: "enum", type: { kind: "string" } } as Type }],
        });
        expect(problems(() => generateSchemas(request({ queries: [odd] })))).toEqual([
            expect.stringMatching(
                /^q\/a\.sql: column "e": Reylo described it in a shape reylo-zod cannot read \(TypeError/,
            ),
        ]);
    });

    test("reports Reylo's own diagnostics and impossible results", () => {
        const failed = query("q/a.sql", {
            columns: [{ name: "x", type: INTEGER }],
            cardinality: "none",
        });
        failed.descriptor.diagnostics.push({ message: "no such column: y", start: 0, end: 1 });
        expect(problems(() => generateSchemas(request({ queries: [failed] })))).toEqual([
            "q/a.sql: no such column: y",
            "q/a.sql: a result of cardinality none with 1 columns",
        ]);
    });
});

describe("export names", () => {
    test("two query files of one camelCase name collide, whatever their folders", () => {
        const found = problems(() =>
            generateSchemas(
                request({ queries: [query("a/get_note.sql", {}), query("b/get-note.sql", {})] }),
            ),
        );
        expect(found).toEqual([
            "a/get_note.sql and b/get-note.sql both make the exports named getNote…: rename one",
        ]);
    });

    test("two tables of one camelCase name collide; a table never collides with a query", () => {
        const found = problems(() =>
            generateSchemas(
                request({
                    tables: [
                        table("user_names", [{ name: "id", type: INTEGER }]),
                        table("userNames", [{ name: "id", type: INTEGER }]),
                    ],
                    queries: [query("q/user_names.sql", {})],
                }),
            ),
        );
        expect(found).toEqual([
            expect.stringMatching(/^table "user_names" and table "userNames" both make/),
        ]);
    });

    test("a name Reylo would refuse is refused", () => {
        expect(
            problems(() => generateSchemas(request({ queries: [query("q/2fa.sql", {})] }))),
        ).toEqual([expect.stringMatching(/^q\/2fa\.sql: "2fa" makes no export name/)]);
    });
});

describe("the module", () => {
    test("is the same whatever the order of the request", () => {
        const other = query("queries/add_note.sql", {
            params: [{ name: "title", type: { kind: "string" } }],
        });
        const users = table("users", [{ name: "id", type: INTEGER }]);
        const forward = generateSchemas(
            request({ tables: [notes, users], queries: [getNote, other] }),
        );
        const backward = generateSchemas(
            request({ tables: [users, notes], queries: [other, getNote] }),
        );
        expect(backward.source).toBe(forward.source);
    });

    test("writes each table's Select, Insert and Update, and a view's Select alone", () => {
        const view = table("note_titles", [{ name: "title", type: TEXT }], "view");
        const { source } = generateSchemas(request({ tables: [notes, view] }));
        expect(source).toContain(
            [
                "export const notesInsert = z.strictObject({",
                "  id: z.string().nullable().exactOptional(),",
                "  title: z.string(),",
                "  body: z.string().exactOptional(),",
                "});",
            ].join("\n"),
        );
        expect(source).toContain("  title_upper: z.string().nullable(),\n});\n/** A row to insert");
        expect(source).toContain("export const noteTitlesSelect = z.strictObject({");
        expect(source).not.toContain("noteTitlesInsert");
    });

    test("writes only the tables asked for, and names the ones the schema lacks", () => {
        expect(generateSchemas(request({ tables: [notes] }), { tables: [] }).source).toBe(
            `${HEADER}\nexport {};\n`,
        );
        expect(
            problems(() =>
                generateSchemas(request({ tables: [notes] }), { tables: ["notes", "nope"] }),
            ),
        ).toEqual(['the schema has no table or view named "nope"; it has "notes"']);
    });

    test("defines a helper schema only where one is used", () => {
        const { source } = generateSchemas(request({ queries: [getNote] }));
        expect(source).not.toMatch(/sqliteBlob|sqliteNumber/);
        const real = query("q/r.sql", { columns: [{ name: "r", type: loose("REAL") }] });
        const withReal = generateSchemas(request({ queries: [real] })).source;
        expect(withReal).toContain("const sqliteNumber = ");
        expect(withReal).not.toContain("const sqliteBlob = ");
    });

    test("BLOBs follow js.codecs.bytes", () => {
        const blob = query("q/b.sql", { columns: [{ name: "b", type: { kind: "bytes" } }] });
        expect(generateSchemas(request({ queries: [blob] })).source).toContain("  b: sqliteBlob,");
        expect(generateSchemas(request({ queries: [blob] }), { bytes: "string" }).source).toContain(
            "  b: z.base64(),",
        );
    });

    test("quotes names and paths wherever they appear", () => {
        const file = 'queries/we"ird*/q.sql';
        const odd = query(file, { columns: [{ name: 'say "hi"', type: TEXT }] });
        const { source } = generateSchemas(request({ queries: [odd] }));
        expect(source).toContain(`// #region query ${JSON.stringify(file)}\n`);
        expect(source).toContain('/** A row "queries/we\\"ird*\\/q.sql" returns. */');
        expect(source).toContain('  "say \\"hi\\"": z.string(),');
    });

    test("keeps the last of a result's columns of one name, as Reylo's rows do, and says so", () => {
        const twice = query("q/t.sql", {
            columns: [
                { name: "id", type: TEXT },
                { name: "id", type: INTEGER },
            ],
        });
        const { source, warnings } = generateSchemas(request({ queries: [twice] }));
        expect(source).toContain("export const tRow = z.strictObject({\n  id: z.int(),\n});");
        expect(warnings).toEqual([
            expect.stringMatching(/^q\/t\.sql: the result has columns of one name/),
        ]);
    });
});

describe("a scoped run", () => {
    const first = query("q/first.sql", {
        columns: [{ name: "a", type: TEXT }],
        cardinality: "one",
    });
    const second = query("q/second.sql", {
        columns: [{ name: "b", type: TEXT }],
        cardinality: "one",
    });
    const gone = query("q/gone.sql", { columns: [{ name: "c", type: TEXT }], cardinality: "one" });
    const previous = generateSchemas(
        request({ tables: [notes], queries: [first, second, gone] }),
    ).source;
    const exists = (file: string) => file !== "q/gone.sql";

    test("replaces the queries it was asked about and keeps the others whose files remain", () => {
        const changed = query("q/first.sql", {
            columns: [{ name: "a", type: INTEGER }],
            cardinality: "one",
        });
        const { source, warnings } = generateSchemas(
            request({ scoped: true, tables: [notes], queries: [changed] }),
            {
                previous: { source: previous, exists },
            },
        );
        expect(source).toBe(
            generateSchemas(request({ tables: [notes], queries: [changed, second] })).source,
        );
        expect(warnings).toEqual(["q/gone.sql: dropped its schemas, since the file is gone"]);
    });

    test("never merges into a module of another layout or tool", () => {
        const options = { previous: { source: "export const a = 1;\n", exists } };
        expect(problems(() => generateSchemas(request({ scoped: true }), options))).toEqual([
            expect.stringMatching(/was not written by this release of reylo-zod/),
        ]);
        const broken = { previous: { source: previous.replace("// #endregion\n", ""), exists } };
        expect(problems(() => generateSchemas(request({ scoped: true }), broken))).toEqual([
            expect.stringMatching(/broken region near line/),
        ]);
    });

    test("checks a kept query's name against the ones it writes", () => {
        const clash = query("other/first.sql", {
            columns: [{ name: "a", type: TEXT }],
            cardinality: "one",
        });
        expect(
            problems(() =>
                generateSchemas(request({ scoped: true, queries: [clash] }), {
                    previous: { source: previous, exists },
                }),
            ),
        ).toEqual([
            "other/first.sql and q/first.sql both make the exports named first…: rename one",
        ]);
    });

    test("and an unscoped run writes exactly the queries it was given", () => {
        const { source } = generateSchemas(request({ queries: [first] }), {
            previous: { source: previous, exists },
        });
        expect(source).not.toContain("second");
    });
});
