import { Unsupported } from "./diagnostics.ts";

const WORDS = /[A-Z]+(?![a-z])|[A-Z]?[a-z]+|[0-9]+/g;

/**
 * The camelCase name Reylo's TypeScript generator gives a query file's export (`list-posts.sql` is
 * `listPosts`, `get_URL_id.sql` is `getUrlId`), applied to a query file's stem or a table's name.
 * Reylo refuses non-ASCII names and names that start with a digit; so does reylo-zod.
 */
export function camelName(name: string): string {
    const words = /^[\x20-\x7e]*$/.test(name) ? (name.match(WORDS) ?? []) : [];
    const first = words[0];
    if (first === undefined || !/^[A-Za-z]/.test(first)) {
        throw new Unsupported(
            `${JSON.stringify(name)} makes no export name: use ASCII letters, digits and underscores, starting with a letter, as Reylo asks of query files`,
        );
    }
    return (
        first.toLowerCase() +
        words
            .slice(1)
            .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
            .join("")
    );
}

/** The stem Reylo names a query file's export by: `queries/get_note.sql` is `get_note`. */
export function queryStem(file: string): string {
    return (file.split("/").at(-1) ?? file).replace(/\.sql$/i, "");
}

/**
 * An object key for a column, field or parameter name. Zod builds its output with plain
 * assignment, so a `__proto__` key would set the prototype instead of holding the value.
 */
export function propertyKey(name: string): string {
    if (name === "__proto__") {
        throw new Unsupported(
            `Zod cannot hold a key named "__proto__", whose assignment sets an object's prototype: rename it (a result column with AS)`,
        );
    }
    return /^[A-Za-z_$][\w$]*$/.test(name) ? name : JSON.stringify(name);
}
