// An app of the packed tarball: the notes server's SQL, with the schemas `reylo generate` wrote
// through reylo-zod composed with its API's own validation, run on node:sqlite. `mise run
// consumer` generates src/*.gen.ts with the real Reylo CLI, type-checks this file and runs it.
import type { GenerateParams } from "reylo/generator";

import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { isDeepStrictEqual } from "node:util";
import { generateSchemas, REYLO_LINE, ReyloZodError } from "reylo-zod";

import { zId, zNoteCreate, zNotePatch } from "./src/api.ts";
import * as queries from "./src/queries.gen.ts";
import * as schemas from "./src/schemas.gen.ts";

function expect(condition: boolean, what: string): void {
    if (!condition) throw new Error(`expected ${what}`);
}

const db = new DatabaseSync(":memory:");
db.exec(readFileSync("reylo/init.sql", "utf8"));
db.exec(
    "INSERT INTO user (id, name, email, created_at, updated_at) VALUES ('ada', 'Ada', 'ada@example.com', 0, 0)",
);

// Creating: the SQL's parameters, with the API's rules for the fields a client sends and a
// stricter id. The API's default for the body applies here, on creation alone.
const createNote = schemas.createNoteParams.extend({ ...zNoteCreate.shape, id: zId });
const draft = { id: "n1", owner_id: "ada", now: 10, title: "Milk" };
const created = schemas.createNoteResult.parse(
    await queries.createNote.run(db, createNote.parse(draft)),
);
expect(
    isDeepStrictEqual(created, {
        id: "n1",
        title: "Milk",
        body: "",
        created_at: 10,
        updated_at: 10,
    }),
    "creation to default the body",
);
expect(
    schemas.createNoteParams.safeParse({ ...draft, id: null, title: " ", body: "" }).success,
    "the SQL alone to take a blank title and a NULL id",
);
for (const refused of [
    { ...draft, title: " " },
    { ...draft, id: null },
    { ...draft, now: 10.5 },
    { ...draft, owner_id: undefined },
]) {
    expect(
        !createNote.safeParse(refused).success,
        `the composed schema to refuse ${JSON.stringify(refused)}`,
    );
}

// Patching: a field left out keeps its value and gets no default. The SQL keeps the title for a
// null too, through coalesce(:title::nullable(text), title), but the API refuses one.
const patchNote = schemas.updateNoteParams.extend(zNotePatch.shape);
const target = { id: "n1", owner_id: "ada", now: 20 };
expect(isDeepStrictEqual(patchNote.parse(target), target), "a patch to fill in no default");
const patched = schemas.updateNoteResult.parse(
    await queries.updateNote.run(db, patchNote.parse({ ...target, body: "Tea" })),
);
expect(
    patched?.title === "Milk" && patched.body === "Tea",
    "the patch to keep the title it left out",
);
expect(
    schemas.updateNoteParams.safeParse({ ...target, title: null }).success,
    "the SQL to take a null title",
);
expect(!patchNote.safeParse({ ...target, title: null }).success, "the API to refuse a null title");

// A table's Update tells a column left out from one set to NULL; its Insert takes the column's
// default by leaving it out, which Update never does.
expect(isDeepStrictEqual(schemas.userUpdate.parse({}), {}), "Update to keep what it leaves out");
expect(
    schemas.userUpdate.parse({ image: null }).image === null,
    "Update to clear a column that takes NULL",
);
expect(
    !schemas.userUpdate.safeParse({ name: null }).success,
    "Update to refuse NULL for a NOT NULL column",
);
expect(
    schemas.userInsert.safeParse({
        id: "bob",
        name: "Bob",
        email: "bob@example.com",
        created_at: 1,
        updated_at: 1,
    }).success,
    "Insert to leave email_verified to its default",
);
expect(
    !schemas.userInsert.safeParse({ id: "bob", name: "Bob", created_at: 1, updated_at: 1 }).success,
    "Insert to need the email",
);

// Reading: a lookup by id narrows the nullable TEXT PRIMARY KEY, a list cannot, and a missing row
// is a null result rather than a row of nulls.
db.exec(
    "INSERT INTO notes (id, owner_id, title, body, created_at, updated_at) VALUES (NULL, 'ada', 'Orphan', '', 1, 1)",
);
const page = schemas.listNotesResult.parse(
    await queries.listNotes.run(db, { owner_id: "ada", page_size: 10 }),
);
expect(
    isDeepStrictEqual(
        page.map(note => note.id),
        ["n1", null],
    ),
    "the list to hold the NULL id",
);
const listedNote = schemas.listNotesRow.extend({ id: zId });
expect(!listedNote.safeParse(page[1]).success, "the API's id to refuse the NULL one");
const note = schemas.getNoteResult.parse(
    await queries.getNote.run(db, { owner_id: "ada", id: "n1" }),
);
expect(note?.id === "n1", "a lookup by id to find the note");
expect(
    !schemas.getNoteRow.safeParse({ ...note, id: null }).success,
    "a looked-up note's id to be no null",
);
expect(
    schemas.getNoteResult.parse(await queries.getNote.run(db, { owner_id: "bob", id: "n1" })) ===
        null,
    "a missing note to be null",
);
expect(!schemas.getNoteRow.safeParse(null).success, "a row to be no null");
const before = schemas.listNotesBeforeResult.parse(
    await queries.listNotesBefore.run(db, { owner_id: "ada", before_id: "n2", page_size: 10 }),
);
expect(before.length === 1, "the page before n2 to hold n1");
expect(
    isDeepStrictEqual(
        schemas.deleteNoteResult.parse(
            await queries.deleteNote.run(db, { owner_id: "ada", id: "n1" }),
        ),
        { id: "n1" },
    ),
    "a delete to return the id",
);
expect(
    schemas.deleteNoteResult.parse(
        await queries.deleteNote.run(db, { owner_id: "ada", id: "n1" }),
    ) === null,
    "a second delete to return null",
);

// Values the SQL's types do not hold.
expect(
    !schemas.listNotesParams.safeParse({ owner_id: "ada", page_size: 2.5 }).success,
    "page_size to be an integer",
);
expect(!schemas.listNotesParams.safeParse({ owner_id: "ada" }).success, "page_size to be required");
expect(
    !schemas.listNotesResult.safeParse([{ ...page[0], title: 123 }]).success,
    "a title to be text",
);
expect(
    !schemas.notesSelect.safeParse({ ...page[0], owner_id: "ada", title: Uint8Array.of(1) })
        .success,
    "a TEXT column to hold no BLOB",
);

// The library itself, for a generator script of one's own.
const request: GenerateParams = {
    version: "0.13.0",
    dialect: { name: "sqlite", version: "3.53.4" },
    root: process.cwd(),
    schema: { dialect: { name: "sqlite", version: "3.53.4" }, tables: [] },
    queries: [],
};
expect(REYLO_LINE === "0.13", "the Reylo line");
expect(
    generateSchemas(request).source.startsWith("// Written by reylo-zod"),
    "the module's header",
);
try {
    generateSchemas({ ...request, version: "0.14.0" });
    expect(false, "a request of Reylo 0.14 to be refused");
} catch (error) {
    expect(
        error instanceof ReyloZodError && error.problems.length === 1,
        "one ReyloZodError problem",
    );
}
