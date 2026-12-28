import type { UserConfig } from "tsdown";

/**
 * Two ESM entries with bundled declarations: the library and the `reylo-zod` command. No
 * CommonJS build: Node 22.12 and later load ESM from CommonJS callers through `require(esm)`, and
 * a single format cannot suffer the dual-package hazard.
 */
const config: UserConfig = {
    entry: ["src/index.ts", "src/cli.ts"],
    format: "esm",
    // The command reads files and stdin; Reylo itself needs Node 24.
    platform: "node",
    target: "node24",
    // `.js` and `.d.ts`, as package.json's exports name them: the package is `type: module`.
    fixedExtension: false,
    // tsconfig.json enables `isolatedDeclarations`, so Oxc emits the declarations without a
    // TypeScript compiler.
    dts: true,
};

export default config;
