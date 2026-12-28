// Types that hold a fixture's Zod schemas against the types Reylo's own TypeScript generator wrote
// for the same SQL. A schema's export names are its query's: `getNote` has `getNoteParams` and
// `getNoteResult`.
import type * as z from "zod";

export type Equal<A, B> =
    (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;

/** "none", or the failing names, so an error reads `'"none"' is not assignable to '"getNote"'`. */
export type None<Failing> = [Failing] extends [never] ? "none" : Failing;

/** What a Reylo query's `.run()` takes and returns: the Standard Typed types it carries. */
type Types<Query> = Query extends { readonly "~standard": { readonly types?: infer T } }
    ? NonNullable<T>
    : never;
export type ParamsOf<Query> = Types<Query> extends { readonly input: infer I } ? I : never;
export type ResultOf<Query> = Types<Query> extends { readonly output: infer O } ? O : never;
export type RowOf<Query> = ResultOf<Query> extends readonly (infer R)[] ? R : never;

type Schema<Schemas, Name extends string> = Name extends keyof Schemas ? Schemas[Name] : never;

/** The queries whose schemas' input and output types are not exactly Reylo's. */
export type Inexact<Queries, Schemas, Names extends Extract<keyof Queries, string>> = {
    [K in Names]: [
        Equal<z.input<Schema<Schemas, `${K}Params`>>, ParamsOf<Queries[K]>>,
        Equal<z.output<Schema<Schemas, `${K}Params`>>, ParamsOf<Queries[K]>>,
        Equal<z.output<Schema<Schemas, `${K}Result`>>, ResultOf<Queries[K]>>,
    ] extends [true, true, true]
        ? never
        : K;
}[Names];

/** The queries whose parsed parameters `.run()` would refuse, or whose parsed results are not its. */
export type Unassignable<Queries, Schemas, Names extends Extract<keyof Queries, string>> = {
    [K in Names]: [
        z.output<Schema<Schemas, `${K}Params`>> extends ParamsOf<Queries[K]> ? true : false,
        z.output<Schema<Schemas, `${K}Result`>> extends ResultOf<Queries[K]> ? true : false,
    ] extends [true, true]
        ? never
        : K;
}[Names];
