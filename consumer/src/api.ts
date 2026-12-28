// The API's own validation, as Hey API generates it from the notes server's OpenAPI document
// (src/api/generated/zod.gen.ts there): what a client may send, apart from what the SQL takes.
import * as z from "zod";

/** An opaque identifier. Compare it, never parse it. */
export const zId = z.string().min(1).max(255);

export const zNoteCreate = z.object({
    title: z.string().min(1).max(1000).regex(/\S/),
    body: z.string().max(100000).optional().default(""),
});

/** A JSON Merge Patch: only the fields present change. */
export const zNotePatch = z.object({
    title: z.string().min(1).max(1000).regex(/\S/).optional(),
    body: z.string().max(100000).optional(),
});
