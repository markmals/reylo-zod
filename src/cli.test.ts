import { spawnSync } from "node:child_process";
import {
    existsSync,
    mkdirSync,
    mkdtempSync,
    readFileSync,
    rmSync,
    statSync,
    utimesSync,
    writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, test } from "vitest";

import { query, request, TEXT } from "./fake-request.ts";
import { generateSchemas } from "./generate.ts";

const cli = fileURLToPath(new URL("cli.ts", import.meta.url));
const reylo = fileURLToPath(new URL("../node_modules/reylo/src/cli.js", import.meta.url));

let root: string;

beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "reylo-zod-cli-"));
});

afterEach(() => {
    rmSync(root, { recursive: true, force: true });
});

function node(args: readonly string[], input = "") {
    return spawnSync(process.execPath, args, { cwd: root, input, encoding: "utf8" });
}

describe("the generator protocol", () => {
    const listNotes = query("queries/list_notes.sql", { columns: [{ name: "title", type: TEXT }] });
    const line = (params: unknown) =>
        `${JSON.stringify({ jsonrpc: "2.0", id: 1, method: "generate", params })}\n`;

    test("writes the module and answers with its path from the working directory", () => {
        const params = { ...request({ queries: [listNotes] }), root };
        const run = node([cli, "--out", "src/schemas.gen.ts"], line(params));
        expect(run.status).toBe(0);
        expect(JSON.parse(run.stdout)).toEqual({
            jsonrpc: "2.0",
            id: 1,
            result: { files: ["src/schemas.gen.ts"], warnings: [] },
        });
        expect(readFileSync(join(root, "src/schemas.gen.ts"), "utf8")).toBe(
            generateSchemas(params).source,
        );
    });

    test("leaves a module it would not change untouched", () => {
        const params = { ...request({ queries: [listNotes] }), root };
        node([cli, "--out", "schemas.gen.ts"], line(params));
        const past = new Date("2026-01-01T00:00:00Z");
        utimesSync(join(root, "schemas.gen.ts"), past, past);
        node([cli, "--out", "schemas.gen.ts"], line(params));
        expect(statSync(join(root, "schemas.gen.ts")).mtime).toEqual(past);
    });

    test("answers a request it refuses with a JSON-RPC error and writes nothing", () => {
        const params = { ...request({}), root, dialect: { name: "postgres", version: "18.6" } };
        const run = node([cli, "--out", "schemas.gen.ts"], line(params));
        expect(JSON.parse(run.stdout).error.message).toMatch(/writes schemas for SQLite/);
        expect(existsSync(join(root, "schemas.gen.ts"))).toBe(false);
    });

    test.each([
        [[], /--out names the TypeScript module/],
        [["--out", "schemas.js"], /a \.ts file/],
        [["--out", "s.ts", "--table", "a", "--no-tables"], /pass one of them/],
        [["--out", "s.ts", "--nope"], /Unknown option '--nope'/],
    ])("refuses the arguments %j with the usage", (args, message) => {
        const run = node([cli, ...args]);
        expect(run.status).toBe(2);
        expect(run.stderr).toMatch(message);
        expect(run.stderr).toContain("Usage: reylo-zod --out <file.ts>");
    });

    test("prints its usage for --help", () => {
        const run = node([cli, "--help"]);
        expect(run.status).toBe(0);
        expect(run.stdout).toContain(
            "reylo generate src/queries -- reylo-zod --out src/schemas.gen.ts",
        );
    });
});

describe("under reylo generate", () => {
    function generate(...paths: string[]) {
        const args = [reylo, "generate", ...paths, "--url", `sqlite:${join(root, "app.db")}`];
        return node([
            ...args,
            "--",
            process.execPath,
            cli,
            "--out",
            "schemas.gen.ts",
            "--no-tables",
        ]);
    }
    const write = (file: string, text: string) => {
        mkdirSync(join(root, file, ".."), { recursive: true });
        writeFileSync(join(root, file), text);
    };

    test(
        "a scoped run keeps the queries outside its scope, and drops those whose file is gone",
        { timeout: 60_000 },
        () => {
            write("package.json", '{ "private": true, "type": "module" }\n');
            write(".reylo.yaml", "js:\n  drivers: [node:sqlite]\n");
            write(
                "schema.sql",
                "CREATE TABLE notes (id text PRIMARY KEY, title text NOT NULL) STRICT;\n",
            );
            write("a/get_note.sql", "SELECT id, title FROM notes WHERE id = :id;\n");
            write("b/list_notes.sql", "SELECT id, title FROM notes;\n");
            write("app.db", "");
            expect(
                node([
                    reylo,
                    "run",
                    "--url",
                    `sqlite:${join(root, "app.db")}`,
                    "--file",
                    "schema.sql",
                ]).status,
            ).toBe(0);
            expect(generate("a", "b").status).toBe(0);
            const both = readFileSync(join(root, "schemas.gen.ts"), "utf8");
            expect(both).toContain(
                "export const getNoteRow = z.strictObject({\n  id: z.string(),\n  title: z.string(),\n});",
            );
            expect(both).toContain("export const listNotesResult = z.array(listNotesRow);");

            write("a/get_note.sql", "SELECT title FROM notes WHERE id = :id;\n");
            expect(generate("a").status).toBe(0);
            const merged = readFileSync(join(root, "schemas.gen.ts"), "utf8");
            expect(merged).toContain(
                "export const getNoteRow = z.strictObject({\n  title: z.string(),\n});",
            );
            expect(merged).toContain("export const listNotesResult = z.array(listNotesRow);");

            rmSync(join(root, "b/list_notes.sql"));
            const dropped = generate("a");
            expect(dropped.stderr).toContain(
                "b/list_notes.sql: dropped its schemas, since the file is gone",
            );
            expect(readFileSync(join(root, "schemas.gen.ts"), "utf8")).not.toContain("listNotes");

            write("a/prototype.sql", `SELECT title AS "__proto__" FROM notes;\n`);
            const refused = generate("a");
            expect(refused.status).toBe(1);
            expect(refused.stderr).toContain(
                'a/prototype.sql: column "__proto__": Zod cannot hold a key named "__proto__"',
            );
            expect(readFileSync(join(root, "schemas.gen.ts"), "utf8")).not.toContain("prototype");
        },
    );
});
