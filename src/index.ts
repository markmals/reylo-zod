/**
 * reylo-zod's public API. The `reylo-zod` command is the usual way in; `generateSchemas` is the
 * same generator for a script of your own around `defineGenerator` from `reylo/generator`.
 * Everything exported here is part of the published contract; anything else in `src/` is
 * internal and may change in any release.
 *
 * @packageDocumentation
 */

export { ReyloZodError } from "./diagnostics.ts";
export { generateSchemas } from "./generate.ts";
export type { BytesCodec, GenerateOptions, GeneratedSchemas, PreviousModule } from "./generate.ts";
export { REYLO_LINE } from "./request.ts";
