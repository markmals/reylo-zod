import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, test } from "vitest";

import { bytesCodec } from "./config.ts";

let root: string;

beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "reylo-zod-config-"));
});

afterEach(() => {
    rmSync(root, { recursive: true, force: true });
});

test("BLOBs are Uint8Arrays unless the project file says otherwise", () => {
    expect(bytesCodec(root, {})).toBe("Uint8Array");
    writeFileSync(join(root, ".reylo.yaml"), "js:\n  drivers: [node:sqlite]\n");
    expect(bytesCodec(root, {})).toBe("Uint8Array");
    writeFileSync(join(root, ".reylo.yaml"), "js:\n  codecs:\n    bytes: Uint8Array\n");
    expect(bytesCodec(root, {})).toBe("Uint8Array");
});

test("js.codecs.bytes: string, in either file name or flow style", () => {
    writeFileSync(join(root, ".reylo.yml"), "js: { codecs: { bytes: string } }\n");
    expect(bytesCodec(root, {})).toBe("string");
});

test("REYLO_CONFIG names the file, as it does for Reylo", () => {
    const elsewhere = join(root, "elsewhere.yaml");
    writeFileSync(elsewhere, "js:\n  codecs:\n    bytes: string\n");
    writeFileSync(join(root, ".reylo.yaml"), "js:\n  codecs:\n    bytes: Uint8Array\n");
    expect(bytesCodec(root, { REYLO_CONFIG: elsewhere })).toBe("string");
});

test("variables expand as Reylo expands them", () => {
    writeFileSync(join(root, ".reylo.yaml"), "js:\n  codecs:\n    bytes: ${BYTES:-string}\n");
    expect(bytesCodec(root, {})).toBe("string");
    expect(bytesCodec(root, { BYTES: "Uint8Array" })).toBe("Uint8Array");
    writeFileSync(join(root, ".reylo.yaml"), "js:\n  codecs:\n    bytes: ${BYTES}\n");
    expect(bytesCodec(root, { BYTES: "" })).toBe("Uint8Array");
    expect(() => bytesCodec(root, {})).toThrow(/\$\{BYTES\}, which is unset and has no fallback/);
    writeFileSync(
        join(root, ".reylo.yaml"),
        'js:\n  codecs:\n    bytes: "${FIRST:-${BYTES:-string}}"\n',
    );
    expect(bytesCodec(root, {})).toBe("string");
    expect(bytesCodec(root, { FIRST: "", BYTES: "Uint8Array" })).toBe("Uint8Array");
    expect(bytesCodec(root, { FIRST: "Uint8Array", BYTES: "string" })).toBe("Uint8Array");
});

test("a codec Reylo does not have, or a file it cannot read, fails the run", () => {
    writeFileSync(join(root, ".reylo.yaml"), "js:\n  codecs:\n    bytes: hex\n");
    expect(() => bytesCodec(root, {})).toThrow(
        /js\.codecs\.bytes is "hex", and Reylo takes string or Uint8Array/,
    );
    writeFileSync(join(root, ".reylo.yaml"), "js: [\n");
    expect(() => bytesCodec(root, {})).toThrow(/\.reylo\.yaml/);
});
