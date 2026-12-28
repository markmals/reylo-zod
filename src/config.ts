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

/** `${VAR}` and `${VAR:-fallback}`, as Reylo expands them in its project file. */
function expand(
    text: string,
    env: Readonly<Record<string, string | undefined>>,
    file: string,
): string {
    return text.replace(
        /\$\{([A-Za-z_][A-Za-z0-9_]*)(?::-([^}]*))?\}/g,
        (_, name: string, fallback: string | undefined) => {
            const value = env[name];
            if (value !== undefined && value !== "") return value;
            if (fallback !== undefined) return fallback;
            if (value === "") return value;
            throw new ReyloZodError([
                `${file}: js.codecs.bytes reads \${${name}}, which is unset and has no fallback`,
            ]);
        },
    );
}
