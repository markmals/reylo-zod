// A CommonJS consumer: the ESM-only build loads through require(esm) in Node 22.12 and later.
const { formatDuration } = require("reylo-zod");

const formatted = formatDuration(90_000);
if (formatted !== "1m 30s") {
    throw new Error(`formatDuration: expected 1m 30s, received ${formatted}`);
}
