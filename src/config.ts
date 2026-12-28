import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parse } from "yaml";

import type { BytesCodec } from "./sqlite-types.ts";

import { ReyloZodError } from "./diagnostics.ts";

/**
 * The codec `js.codecs.bytes` in the project's Reylo file sets for BLOB values, the one codec
 * family Reylo applies on SQLite. The generator request does not carry it, so reylo-zod reads the
 * file Reylo reads: `REYLO_CONFIG`, else `.reylo.yaml` or `.reylo.yml` in the project root.
 */
export function bytesCodec(
    root: string,
    env: Readonly<Record<string, string | undefined>>,
): BytesCodec {
    const configured = env.REYLO_CONFIG;
    const file =
        configured !== undefined && configured !== ""
            ? resolve(configured)
            : [".reylo.yaml", ".reylo.yml"].map(name => join(root, name)).find(existsSync);
    if (file === undefined) return "Uint8Array";
    let config: unknown;
    try {
        config = parse(readFileSync(file, "utf8"));
    } catch (error) {
        throw new ReyloZodError([
            `${file}: ${error instanceof Error ? error.message : String(error)}`,
        ]);
    }
    const written = (config as { js?: { codecs?: { bytes?: unknown } } } | null)?.js?.codecs?.bytes;
    if (written === undefined || written === null) return "Uint8Array";
    const value = typeof written === "string" ? expand(written, env, file) : written;
    if (value === "" || value === "Uint8Array") return "Uint8Array";
    if (value === "string") return "string";
    throw new ReyloZodError([
        `${file}: js.codecs.bytes is ${JSON.stringify(value)}, and Reylo takes string or Uint8Array`,
    ]);
}

/**
 * `${VAR}` and `${VAR:-fallback}`, as Reylo 0.13's `interpolate` expands them in its project file:
 * `${VAR}` takes VAR even when empty, a fallback applies when VAR is unset or empty and may hold
 * variables of its own, and a `${` that opens neither stays as it is.
 */
function expand(
    text: string,
    env: Readonly<Record<string, string | undefined>>,
    file: string,
): string {
    let out = "";
    let rest = text;
    for (let at = rest.indexOf("${"); at >= 0; at = rest.indexOf("${")) {
        out += rest.slice(0, at);
        const after = rest.slice(at + 2);
        const opened = /^([A-Za-z_][A-Za-z0-9_]*)(\}|:-)/.exec(after);
        const end = opened?.[2] === ":-" ? closing(after, opened[0].length) : -1;
        if (opened === null || (opened[2] === ":-" && end < 0)) {
            out += "${";
            rest = after;
            continue;
        }
        const name = String(opened[1]);
        const value = env[name];
        if (opened[2] === "}") {
            if (value === undefined) {
                throw new ReyloZodError([
                    `${file}: js.codecs.bytes reads \${${name}}, which is unset and has no fallback`,
                ]);
            }
            out += value;
            rest = after.slice(opened[0].length);
        } else {
            const fallback = after.slice(opened[0].length, end);
            out += value !== undefined && value !== "" ? value : expand(fallback, env, file);
            rest = after.slice(end + 1);
        }
    }
    return out + rest;
}

/** The index of the `}` that closes a fallback starting at `from`, counting nested `${`. */
function closing(text: string, from: number): number {
    let depth = 1;
    for (let i = from; i < text.length; i++) {
        if (text.startsWith("${", i)) {
            depth++;
            i++;
        } else if (text[i] === "}" && --depth === 0) {
            return i;
        }
    }
    return -1;
}
