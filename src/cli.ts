#!/usr/bin/env node
import type { GenerateParams, GenerateResult } from "reylo/generator";

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";
import { parseArgs } from "node:util";
import { defineGenerator } from "reylo/generator";

import { bytesCodec } from "./config.ts";
import { generateSchemas } from "./generate.ts";
import { checkRequest } from "./request.ts";

const USAGE = `Usage: reylo-zod --out <file.ts> [--table <name>]... [--no-tables]

Writes Zod schemas for a Reylo project's queries and tables. Reylo runs it: list it under
generators in .reylo.yaml, or pass it to reylo generate after --:

  reylo generate src/queries -- reylo-zod --out src/schemas.gen.ts

Options:
  --out <file.ts>   The TypeScript module to write, from the working directory
  --table <name>    Write schemas for this table or view; repeat for more (default: all)
  --no-tables       Write schemas for the queries alone
  -h, --help        Print this help`;

interface Options {
    readonly out: string;
    readonly tables: readonly string[] | undefined;
}

process.exitCode = await main(process.argv.slice(2));

async function main(args: string[]): Promise<number> {
    const options = parse(args);
    if (typeof options === "number") return options;
    if (process.stdin.isTTY) {
        return fail(
            "reylo-zod reads its request from reylo generate on stdin, so run it through reylo generate",
        );
    }
    await defineGenerator(request => write(request, options));
    return 0;
}

function parse(args: string[]): Options | number {
    let values;
    try {
        ({ values } = parseArgs({
            args,
            options: {
                out: { type: "string" },
                table: { type: "string", multiple: true },
                "no-tables": { type: "boolean" },
                help: { type: "boolean", short: "h" },
            },
        }));
    } catch (error) {
        return fail(error instanceof Error ? error.message : String(error), 2);
    }
    if (values.help === true) {
        process.stdout.write(`${USAGE}\n`);
        return 0;
    }
    if (values.out === undefined || !/\.[cm]?ts$/.test(values.out)) {
        return fail("--out names the TypeScript module to write, a .ts file", 2);
    }
    if (values.table !== undefined && values["no-tables"] === true) {
        return fail("--table and --no-tables ask for different tables: pass one of them", 2);
    }
    return { out: values.out, tables: values["no-tables"] === true ? [] : values.table };
}

/**
 * Writes the module, and leaves an unchanged one untouched so a watcher sees no change. Paths
 * Reylo reports are relative to the working directory, as the protocol has them.
 */
function write(request: GenerateParams, options: Options): GenerateResult {
    const { root } = checkRequest(request);
    const target = resolve(options.out);
    const current = existsSync(target) ? readFileSync(target, "utf8") : undefined;
    const { source, warnings } = generateSchemas(request, {
        bytes: bytesCodec(root, process.env),
        ...(options.tables === undefined ? {} : { tables: options.tables }),
        ...(current === undefined
            ? {}
            : { previous: { source: current, exists: file => existsSync(resolve(root, file)) } }),
    });
    if (source !== current) {
        mkdirSync(dirname(target), { recursive: true });
        writeFileSync(target, source);
    }
    return { files: [relative(process.cwd(), target)], warnings: [...warnings] };
}

function fail(message: string, code = 1): number {
    process.stderr.write(`reylo-zod: ${message}\n${code === 2 ? `\n${USAGE}\n` : ""}`);
    return code;
}
