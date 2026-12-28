import { Unsupported } from "./diagnostics.ts";

/**
 * The camelCase name Reylo's TypeScript generator gives a query file's export (`list-posts.sql` is
 * `listPosts`, `get_URL_id.sql` is `getUrlId`), applied to a query file's stem or a table's name.
 * It is Reylo 0.13's `exportName`, which refuses other characters and a name that starts with a
 * digit; so does reylo-zod.
 */
export function camelName(name: string): string {
    const words = /^[A-Za-z0-9_\-. ]+$/.test(name)
        ? name
              .split(/[_\-. ]+/)
              .filter(Boolean)
              .flatMap(part => part.split(/(?<=[a-z0-9])(?=[A-Z])|(?<=[A-Z])(?=[A-Z][a-z])/))
              .map(word => word.toLowerCase())
        : [];
    const camel = words
        .map((word, index) => (index === 0 ? word : word.charAt(0).toUpperCase() + word.slice(1)))
        .join("");
    if (!/^[a-z]/.test(camel)) {
        throw new Unsupported(
            `${JSON.stringify(name)} makes no export name: use letters, digits, underscores, hyphens, dots and spaces, starting with a letter, as Reylo asks of query files`,
        );
    }
    return camel;
}

/** The stem Reylo names a query file's export by: `queries/get_note.sql` is `get_note`. */
export function queryStem(file: string): string {
    const name = file.slice(file.lastIndexOf("/") + 1);
    const dot = name.lastIndexOf(".");
    return dot > 0 ? name.slice(0, dot) : name;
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
