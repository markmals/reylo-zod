// Type-checked by `mise run consumer`, never run: each schema the packed reylo-zod wrote has the
// types Reylo's own generator wrote for the same query, and the published declarations are exact.
import type { GenerateOptions } from "reylo-zod";
import type * as z from "zod";

import { generateSchemas } from "reylo-zod";

import type * as queries from "./src/queries.gen.ts";
import type * as schemas from "./src/schemas.gen.ts";

type Equal<A, B> =
    (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
type Queries = typeof queries;
type Schemas = typeof schemas;
type Types<K extends keyof Queries> = NonNullable<Queries[K]["~standard"]["types"]>;
type Schema<K extends string> = K extends keyof Schemas ? Schemas[K] : never;
type Inexact = {
    [K in Extract<keyof Queries, string>]: [
        Equal<z.input<Schema<`${K}Params`>>, Types<K>["input"]>,
        Equal<z.output<Schema<`${K}Params`>>, Types<K>["input"]>,
        Equal<z.output<Schema<`${K}Result`>>, Types<K>["output"]>,
    ] extends [true, true, true]
        ? never
        : K;
}[Extract<keyof Queries, string>];

// A failure names the queries: `Type '"none"' is not assignable to type '"getNote"'`.
type None<Failing> = [Failing] extends [never] ? "none" : Failing;
export const inexact: None<Inexact> = "none";

// The narrowing a lookup by id gives, which a list does not.
export const lookedUp: Equal<NonNullable<z.output<Schemas["getNoteResult"]>>["id"], string> = true;
export const listed: Equal<z.output<Schemas["listNotesRow"]>["id"], string | null> = true;

// Never called: these lines prove the declarations are precise and the exports map is closed.
export async function publishedContract(): Promise<void> {
    // @ts-expect-error generateSchemas takes a Reylo generate request.
    generateSchemas("notes");
    // @ts-expect-error Reylo represents a BLOB as a Uint8Array or a base64 string.
    const options: GenerateOptions = { bytes: "hex" };
    // @ts-expect-error dist/ is not exported, so deep imports do not resolve.
    await import("reylo-zod/dist/index.js");
    void options;
}
