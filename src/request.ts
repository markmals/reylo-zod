import type { GenerateParams } from "reylo/generator";

import { ReyloZodError } from "./diagnostics.ts";

/**
 * The Reylo release line whose generator protocol, a preview before Reylo 1.0, this release
 * reads. Reylo keeps the protocol compatible within one `0.minor` line.
 */
export const REYLO_LINE = "0.13";

const CARDINALITIES = ["one", "at_most_one", "many", "none"];

/**
 * Checks what reylo-zod reads of a `generate` request: the Reylo line, the dialect, and the shape
 * of the schema and query descriptors. Types inside them are checked as they are mapped.
 */
export function checkRequest(request: unknown): GenerateParams {
    if (!isObject(request)) throw new ReyloZodError(["the generator request is not an object"]);
    const { version, dialect } = request;
    if (typeof version !== "string" || !version.startsWith(`${REYLO_LINE}.`)) {
        throw new ReyloZodError([
            `Reylo ${String(version)} sent this request, and reylo-zod reads the preview generator protocol of Reylo ${REYLO_LINE}.x: run it with reylo ${REYLO_LINE}.x, or use a reylo-zod release made for Reylo ${String(version)}`,
        ]);
    }
    const name = isObject(dialect) ? dialect.name : undefined;
    if (name !== "sqlite") {
        throw new ReyloZodError([
            `reylo-zod writes schemas for SQLite, and this project's database is ${typeof name === "string" ? name : "of no dialect the request names"}`,
        ]);
    }
    const problems: string[] = [];
    if (typeof request.root !== "string") problems.push("the request names no project root");
    if (request.scoped !== undefined && request.scoped !== true) {
        problems.push(`the request's "scoped" is ${JSON.stringify(request.scoped)}, not true`);
    }
    const tables = isObject(request.schema) ? request.schema.tables : undefined;
    if (!Array.isArray(tables)) problems.push("the request's schema lists no tables");
    else tables.forEach((table: unknown, index) => checkTable(table, index, problems));
    if (!Array.isArray(request.queries)) problems.push("the request lists no queries");
    else request.queries.forEach((query: unknown, index) => checkQuery(query, index, problems));
    if (problems.length > 0) throw new ReyloZodError(problems);
    return request as unknown as GenerateParams;
}

function checkTable(table: unknown, index: number, problems: string[]): void {
    if (!isObject(table) || typeof table.name !== "string" || typeof table.kind !== "string") {
        problems.push(`table ${index} of the schema has no name or kind`);
        return;
    }
    if (!slots(table.columns)) {
        problems.push(`table ${JSON.stringify(table.name)}: its columns are not named and typed`);
    }
}

function checkQuery(query: unknown, index: number, problems: string[]): void {
    const file = isObject(query) && typeof query.file === "string" ? query.file : undefined;
    const descriptor = isObject(query) ? query.descriptor : undefined;
    if (file === undefined || !isObject(descriptor)) {
        problems.push(`query ${index} of the request has no file or descriptor`);
        return;
    }
    const result = isObject(descriptor.result) ? descriptor.result : {};
    if (!slots(descriptor.params)) problems.push(`${file}: its parameters are not named and typed`);
    if (!CARDINALITIES.includes(result.cardinality as string)) {
        problems.push(
            `${file}: its result's cardinality is ${JSON.stringify(result.cardinality)}, not one of ${CARDINALITIES.join(", ")}`,
        );
    }
    if (!slots(result.columns))
        problems.push(`${file}: its result's columns are not named and typed`);
    if (!Array.isArray(descriptor.diagnostics)) {
        problems.push(`${file}: its descriptor has no list of diagnostics`);
    }
}

function slots(value: unknown): boolean {
    return (
        Array.isArray(value) &&
        value.every(slot => isObject(slot) && typeof slot.name === "string" && isObject(slot.type))
    );
}

function isObject(value: unknown): value is Readonly<Record<string, unknown>> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}
