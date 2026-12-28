import type { GenerateParams, SchemaTable } from "reylo/generator";

import type { Region } from "./module.ts";
import type { BytesCodec } from "./sqlite-types.ts";

import { attempt, ReyloZodError } from "./diagnostics.ts";
import { parseModule, renderModule } from "./module.ts";
import { camelName, queryStem } from "./names.ts";
import { renderQuery } from "./queries.ts";
import { checkRequest } from "./request.ts";
import { renderTable } from "./tables.ts";

export type { BytesCodec } from "./sqlite-types.ts";

/** How to write the module. Every option has the default `reylo-zod` with no flags uses. */
export interface GenerateOptions {
    /**
     * How the project's Reylo represents a BLOB, which `js.codecs.bytes` in `.reylo.yaml` sets:
     * a `Uint8Array` (the default), or its base64 `string`.
     */
    readonly bytes?: BytesCodec;
    /** The tables and views to write schemas for, by name: all of them by default, none for `[]`. */
    readonly tables?: readonly string[];
    /**
     * The module a scoped request (`reylo generate <paths>`) replaces. Its regions for query
     * files outside the scope that still exist stay as they are, so a scoped run never drops a
     * query it was not asked about.
     */
    readonly previous?: PreviousModule;
}

export interface PreviousModule {
    readonly source: string;
    /** Whether a query file, relative to the project root, still exists. */
    readonly exists: (file: string) => boolean;
}

export interface GeneratedSchemas {
    /** The TypeScript module, importing nothing but `zod`. */
    readonly source: string;
    /** What a run should print, such as previous regions it kept or dropped. */
    readonly warnings: readonly string[];
}

/**
 * Writes the Zod schemas of a Reylo `generate` request: each query's parameters, row and result,
 * and each table's rows to select, insert and update. Throws a `ReyloZodError` that lists every
 * problem when the request is not one reylo-zod can express in full, rather than widen a schema.
 */
export function generateSchemas(
    request: GenerateParams,
    options: GenerateOptions = {},
): GeneratedSchemas {
    const { schema, queries, scoped } = checkRequest(request);
    const bytes = options.bytes ?? "Uint8Array";
    const problems: string[] = [];
    const warnings: string[] = [];
    const regions: Region[] = [];
    const tableNames = new Map<string, string>();
    for (const table of chosenTables(schema.tables, options.tables, problems)) {
        const owner = `table ${JSON.stringify(table.name)}`;
        const base = claim(tableNames, owner, () => camelName(table.name), problems);
        if (base !== undefined) regions.push(renderTable(table, base, bytes, problems));
    }
    const queryNames = new Map<string, string>();
    for (const query of queries) {
        const base = claim(
            queryNames,
            query.file,
            () => camelName(queryStem(query.file)),
            problems,
        );
        if (base !== undefined) regions.push(renderQuery(query, base, bytes, problems, warnings));
    }
    if (scoped === true && options.previous !== undefined) {
        const asked = new Set(queries.map(query => query.file));
        for (const region of parseModule(options.previous.source) ?? unmergeable()) {
            if (region.kind !== "query" || asked.has(region.key)) continue;
            if (!options.previous.exists(region.key)) {
                warnings.push(`${region.key}: dropped its schemas, since the file is gone`);
                continue;
            }
            claim(queryNames, region.key, () => camelName(queryStem(region.key)), problems);
            regions.push(region);
        }
    }
    if (problems.length > 0) throw new ReyloZodError(problems);
    return { source: renderModule(regions), warnings };
}

function chosenTables(
    tables: readonly SchemaTable[],
    names: readonly string[] | undefined,
    problems: string[],
): readonly SchemaTable[] {
    if (names === undefined) return tables;
    const missing = names.filter(name => !tables.some(table => table.name === name));
    for (const name of missing) {
        problems.push(
            `the schema has no table or view named ${JSON.stringify(name)}; it has ${tables.map(table => JSON.stringify(table.name)).join(", ") || "none"}`,
        );
    }
    return tables.filter(table => names.includes(table.name));
}

/** The export name `owner` makes, once no other owner of its kind makes it too. */
function claim(
    names: Map<string, string>,
    owner: string,
    name: () => string,
    problems: string[],
): string | undefined {
    const base = attempt(problems, owner, name);
    if (base === undefined) return undefined;
    const other = names.get(base);
    if (other !== undefined) {
        problems.push(`${other} and ${owner} both make the exports named ${base}…: rename one`);
        return undefined;
    }
    names.set(base, owner);
    return base;
}

function unmergeable(): never {
    throw new ReyloZodError([
        "the module this scoped run would merge into was not written by this release of reylo-zod: run reylo generate with every query path, or delete the module",
    ]);
}
