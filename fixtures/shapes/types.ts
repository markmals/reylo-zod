// Type-checked by `mise run typecheck`, never run: every schema reylo-zod wrote has the types
// Reylo's own TypeScript generator wrote for the same SQL, under `exactOptionalPropertyTypes`.
import type * as z from "zod";

import type { Equal, Inexact, None, RowOf, Unassignable } from "../compare.ts";
import type * as queries from "./queries.gen.ts";
import type * as schemas from "./schemas.gen.ts";

type Queries = typeof queries;
type Schemas = typeof schemas;

// Where Zod has no schema of Reylo's exact type, the parsed value is still one Reylo takes:
// `z.json()` reads JSON alone where Reylo's `JsonInput` also takes a `toJSON()`, its output has
// no `undefined` property values where Reylo's `Json` allows them, and `z.strictObject({})` is
// `Record<string, never>` where Reylo writes `Record<never, never>`. A JSON Schema without
// `additionalProperties: false` is a `z.looseObject`, which keeps other keys and says so.
type Assignable = "echoJson" | "jsonDocuments" | "putOpenSetting";
type Exact = Exclude<Extract<keyof Queries, string>, Assignable>;

export const exact: None<Inexact<Queries, Schemas, Exact>> = "none";
export const assignable: None<Unassignable<Queries, Schemas, Assignable>> = "none";

// A table's Select schema reads what `SELECT *` from it returns.
export const tables: [
    Equal<z.output<Schemas["peopleSelect"]>, RowOf<Queries["selectPeople"]>>,
    Equal<z.output<Schemas["notesSelect"]>, RowOf<Queries["selectNotes"]>>,
    Equal<z.output<Schemas["ordersSelect"]>, RowOf<Queries["selectOrders"]>>,
    Equal<z.output<Schemas["settingsSelect"]>, RowOf<Queries["selectSettings"]>>,
    Equal<z.output<Schemas["peopleNamesSelect"]>, RowOf<Queries["selectPeopleNames"]>>,
] = [true, true, true, true, true];

// @ts-expect-error A view takes no writes, so it has no Insert schema.
export type ViewInsert = Schemas["peopleNamesInsert"];

// @ts-expect-error name_upper is generated, so an insert takes no value for it.
export const generated: z.input<Schemas["peopleInsert"]> = { name: "Ada", name_upper: "ADA" };

export const missing: z.output<Schemas["getNoteResult"]> = {
    // @ts-expect-error A missing note is a null result, never a note whose id is null.
    id: null,
    title: "",
    body: "",
    created_at: 0,
    updated_at: 0,
};
