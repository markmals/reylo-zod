import { ReyloZodError } from "./diagnostics.ts";
import { HELPERS } from "./zod-source.ts";

/**
 * The first line of every module reylo-zod writes. A scoped run merges only into a module that
 * starts with it, so it changes whenever the layout of the regions below it does.
 */
export const HEADER =
    "// Written by reylo-zod from Reylo's descriptors: edit the SQL and run `reylo generate` again, never this file.";

/** The exports of one table or one query file, between `// #region` and `// #endregion`. */
export interface Region {
    readonly kind: "table" | "query";
    /** The table's name, or the query's file relative to the project root. */
    readonly key: string;
    readonly text: string;
}

const REGION = /^\/\/ #region (table|query) (".*")$/;
const END = "// #endregion";

/**
 * The whole module: tables, then queries, each in code-unit order of their names so the output
 * never depends on the order of the request or the machine's locale.
 */
export function renderModule(regions: readonly Region[]): string {
    if (regions.length === 0) return `${HEADER}\nexport {};\n`;
    const sorted = [...regions].sort(
        (a, b) =>
            compare(a.kind === "table" ? 0 : 1, b.kind === "table" ? 0 : 1) ||
            compare(a.key, b.key),
    );
    const helpers = HELPERS.filter(helper => {
        const use = new RegExp(`\\b${helper.name}\\b`);
        return sorted.some(region => use.test(region.text));
    });
    const blocks = [
        `${HEADER}\nimport * as z from "zod";`,
        ...helpers.map(helper => helper.lines.join("\n")),
        ...sorted.map(
            region =>
                `// #region ${region.kind} ${JSON.stringify(region.key)}\n${region.text}\n${END}`,
        ),
    ];
    return `${blocks.join("\n\n")}\n`;
}

/**
 * The regions of a module reylo-zod wrote, or undefined when another tool or an older layout
 * wrote it.
 */
export function parseModule(source: string): Region[] | undefined {
    const lines = source.split("\n");
    if (lines[0] !== HEADER) return undefined;
    const regions: Region[] = [];
    let open: { kind: "table" | "query"; key: string; lines: string[] } | undefined;
    for (const [index, line] of lines.entries()) {
        const start = REGION.exec(line);
        if (open === undefined) {
            if (start !== null) {
                const kind = start[1] === "table" ? "table" : "query";
                open = { kind, key: keyOf(start[2], index), lines: [] };
            } else if (line === END) {
                throw unreadable(index);
            }
        } else if (start !== null) {
            throw unreadable(index);
        } else if (line === END) {
            regions.push({ kind: open.kind, key: open.key, text: open.lines.join("\n") });
            open = undefined;
        } else {
            open.lines.push(line);
        }
    }
    if (open !== undefined) throw unreadable(lines.length - 1);
    return regions;
}

function keyOf(text: string | undefined, line: number): string {
    try {
        const key: unknown = JSON.parse(String(text));
        if (typeof key === "string") return key;
    } catch {
        // A key that is not JSON text is a broken region, as below.
    }
    throw unreadable(line);
}

/** A JSDoc-safe rendering of a name or path. */
export function quoted(name: string): string {
    return JSON.stringify(name).replaceAll("*/", "*\\/");
}

function unreadable(line: number): ReyloZodError {
    return new ReyloZodError([
        `the module this scoped run merges into has a broken region near line ${line + 1}: run reylo generate with every query path, or delete the module`,
    ]);
}

function compare(a: string | number, b: string | number): number {
    return a < b ? -1 : a > b ? 1 : 0;
}
