// A CommonJS consumer: the ESM-only build loads through require(esm) in Node 22.12 and later.
const { generateSchemas } = require("reylo-zod");

const sqlite = { name: "sqlite", version: "3.53.4" };
const { source } = generateSchemas({
    version: "0.13.0",
    dialect: sqlite,
    root: process.cwd(),
    schema: {
        dialect: sqlite,
        tables: [
            { name: "tags", kind: "table", columns: [{ name: "name", type: { kind: "string" } }] },
        ],
    },
    queries: [],
});
if (!source.includes("export const tagsSelect = z.strictObject({\n  name: z.string(),\n});")) {
    throw new Error(`generateSchemas: unexpected module\n${source}`);
}
