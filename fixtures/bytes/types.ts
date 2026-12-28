// Type-checked by `mise run typecheck`, never run: with `js.codecs.bytes: string`, every BLOB is
// its base64 text, in Reylo's types and in the schemas alike.
import type { Inexact, None } from "../compare.ts";
import type * as queries from "./queries.gen.ts";
import type * as schemas from "./schemas.gen.ts";

type Queries = typeof queries;

export const exact: None<Inexact<Queries, typeof schemas, Extract<keyof Queries, string>>> = "none";
