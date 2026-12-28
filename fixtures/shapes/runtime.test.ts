import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { beforeEach, describe, expect, test } from "vitest";

import * as queries from "./queries.gen.ts";
import * as schemas from "./schemas.gen.ts";

let db: DatabaseSync;

beforeEach(() => {
    db = new DatabaseSync(":memory:");
    db.exec(readFileSync(new URL("migrations/001_schema.sql", import.meta.url), "utf8"));
    // Values a loose column holds beside its declared type: a REAL 2.5 and an infinity in INTEGER
    // and REAL columns, NUMERIC text, and a BIGINT past 2^53.
    db.exec(`
        INSERT INTO people (id, name, email, github_id, active, score, balance, born, avatar, misc)
        VALUES (1, 'Ada', 'ada@example.com', 9007199254740993, 1, 1e999, '12.50', '2026-01-02', x'0102', 'x'),
            (2, 'Grace', NULL, NULL, 0, 0.5, 3, NULL, NULL, NULL);
        INSERT INTO notes (id, owner_id, title, created_at, updated_at)
        VALUES ('n1', 1, 'Milk', 2.5, 3), (NULL, 1, 'No id', 1, 1);
        INSERT INTO orders (person_id, total_cents, receipt) VALUES (1, 150, x'ff'), (1, 20, NULL);
        INSERT INTO settings ("key", "value", "has space", "quote""d", "select", "constructor")
        VALUES ('url', 'https://example.com', 1, 'q', 's', 'c');
    `);
});

describe("query results parse with their schemas", () => {
    test("a TEXT PRIMARY KEY without NOT NULL reads as nullable, and a lookup by id narrows it", async () => {
        const notes = schemas.listNotesResult.parse(
            await queries.listNotes.run(
                db,
                schemas.listNotesParams.parse({ owner_id: 1, page_size: 10 }),
            ),
        );
        expect(notes.map(note => note.id)).toEqual(["n1", null]);
        // A REAL 2.5 in the INTEGER column comes back as itself.
        expect(notes[0]?.created_at).toBe(2.5);

        const note = schemas.getNoteResult.parse(
            await queries.getNote.run(db, { owner_id: 1, id: "n1" }),
        );
        expect(note).toMatchObject({ id: "n1", title: "Milk" });
        expect(schemas.getNoteRow.safeParse({ ...note, id: null }).success).toBe(false);
    });

    test("a missing row is a null result, apart from a nullable column", async () => {
        const missing = await queries.getNote.run(db, { owner_id: 2, id: "n1" });
        expect(schemas.getNoteResult.parse(missing)).toBeNull();
        expect(schemas.getNoteRow.safeParse(missing).success).toBe(false);
        expect(
            schemas.deleteNoteResult.parse(
                await queries.deleteNote.run(db, { owner_id: 1, id: "n1" }),
            ),
        ).toEqual({ id: "n1" });
        expect(
            schemas.deleteNoteResult.parse(
                await queries.deleteNote.run(db, { owner_id: 1, id: "n1" }),
            ),
        ).toBeNull();
    });

    test("one row, no rows, and a write without RETURNING", async () => {
        const counted = schemas.countPeopleResult.parse(
            await queries.countPeople.run(db, { offset: 1 }),
        );
        expect(counted).toEqual({ people: 2, best_score: Infinity, next: 2 });
        expect(schemas.countPeopleResult.safeParse(null).success).toBe(false);

        const params = schemas.addOrderParams.parse({
            person_id: 2,
            total_cents: 5,
            status: "open",
        });
        expect(
            schemas.addOrderResult.parse(await queries.addOrder.run(db, params)),
        ).toBeUndefined();
        expect(schemas.addOrderResult.safeParse({}).success).toBe(false);
    });

    test("every declared type of a loose table, read as Reylo decodes it", async () => {
        const people = schemas.selectPeopleResult.parse(await queries.selectPeople.run(db));
        expect(people[0]).toMatchObject({
            github_id: 9007199254740993n,
            active: true,
            score: Infinity,
            balance: 12.5,
            born: "2026-01-02",
            avatar: Uint8Array.of(1, 2),
            misc: "x",
            handle: "anon",
            name_upper: "ADA",
            name_length: 3,
        });
        for (const row of people) expect(schemas.peopleSelect.parse(row)).toEqual(row);
        const ada = people[0];
        expect(schemas.peopleSelect.safeParse({ ...ada, active: 1 }).success).toBe(false);
        expect(schemas.peopleSelect.safeParse({ ...ada, github_id: 5 }).success).toBe(false);
        expect(schemas.peopleSelect.safeParse({ ...ada, avatar: "AQI=" }).success).toBe(false);
        expect(schemas.peopleSelect.safeParse({ ...ada, name: Uint8Array.of(65) }).success).toBe(
            false,
        );
    });

    test("joins make the joined side nullable, and aliases name the keys", async () => {
        const rows = schemas.personOrdersResult.parse(
            await queries.personOrders.run(db, { active: true }),
        );
        expect(rows).toEqual([
            {
                person_id: 1,
                name: "Ada",
                order_id: 1,
                total_cents: 150,
                status: "open",
                receipt: Uint8Array.of(255),
                total: 2,
            },
            {
                person_id: 1,
                name: "Ada",
                order_id: 2,
                total_cents: 20,
                status: "open",
                receipt: null,
                total: 2,
            },
        ]);
        const grace = schemas.personOrdersResult.parse(
            await queries.personOrders.run(db, { active: false }),
        );
        expect(grace).toEqual([
            {
                person_id: 2,
                name: "Grace",
                order_id: null,
                total_cents: null,
                status: null,
                receipt: null,
                total: 1,
            },
        ]);
    });

    test("JSON a query builds, enums, literals and comparisons", async () => {
        const [big, small] = schemas.orderSummariesResult.parse(
            await queries.orderSummaries.run(db),
        );
        expect(big).toEqual({
            name: "Ada",
            summary: {
                total_cents: 150,
                active: 1,
                score: Infinity,
                pair: [1, "open"],
                flags: { big: 1 },
            },
            order_ids: [1, 2],
            extracted: null,
            size: "big",
            kind: "order",
            is_big: true,
            code: 1,
        });
        expect(small).toMatchObject({ size: "small", is_big: false });
        expect(schemas.orderSummariesRow.safeParse({ ...big, size: "medium" }).success).toBe(false);
        expect(schemas.orderSummariesRow.safeParse({ ...big, code: 3 }).success).toBe(false);

        const documents = schemas.jsonDocumentsResult.parse(
            await queries.jsonDocuments.run(db, { id: 1 }),
        );
        expect(documents).toEqual({
            empty_object: {},
            empty_array: [],
            mixed: [null, null, 1.5],
            document: { document: { a: 1 } },
            ids_by_name: { Ada: 1, Grace: 2 },
        });
    });

    test("keys that are no identifiers, and names Reylo camel-cases", async () => {
        const settings = schemas.selectSettingsResult.parse(await queries.selectSettings.run(db));
        expect(settings[0]).toEqual({
            key: "url",
            value: "https://example.com",
            "has space": 1,
            'quote"d': "q",
            select: "s",
            constructor: "c",
        });
        expect(schemas.getUrlSettingResult.parse(await queries.getUrlSetting.run(db))).toEqual({
            value: "https://example.com",
        });
        expect(
            schemas.listPeopleResult.parse(await queries.listPeople.run(db, { pattern: "G%" })),
        ).toEqual([{ id: 2, name: "Grace" }]);
    });
});

describe("parameters", () => {
    test("a nullable parameter may be left out, which binds NULL, but never set to undefined", async () => {
        const created = schemas.createNoteResult.parse(
            await queries.createNote.run(
                db,
                schemas.createNoteParams.parse({ owner_id: 2, title: "T", body: "", now: 10 }),
            ),
        );
        expect(created.id).toBeNull();
        expect(
            schemas.createNoteParams.safeParse({
                owner_id: 2,
                title: "T",
                body: "",
                now: 10,
                id: undefined,
            }).success,
        ).toBe(false);

        // Through coalesce(:title::nullable(text), title), null and leaving it out both keep the title.
        for (const patch of [{}, { title: null }]) {
            const params = schemas.updateNoteParams.parse({
                owner_id: 1,
                id: "n1",
                now: 20,
                body: "Tea",
                ...patch,
            });
            const note = schemas.updateNoteResult.parse(await queries.updateNote.run(db, params));
            expect(note).toMatchObject({ title: "Milk", body: "Tea", updated_at: 20 });
        }
    });

    test("each declared type takes what Reylo binds, and nothing else", async () => {
        const person = {
            name: "Linus",
            github_id: 2n ** 60n,
            active: true,
            balance: "12.5",
            avatar: Uint8Array.of(7),
            misc: "m",
        };
        const added = schemas.addPersonResult.parse(
            await queries.addPerson.run(db, schemas.addPersonParams.parse(person)),
        );
        expect(added).toMatchObject({
            name: "Linus",
            handle: "anon",
            active: true,
            name_upper: "LINUS",
        });

        const refused = [
            { ...person, github_id: 2n ** 63n },
            { ...person, github_id: 2.5 },
            { ...person, avatar: "Bw==" },
            { ...person, name: null },
            { ...person, misc: undefined },
            { ...person, nickname: "extra" },
            { ...person, score: NaN },
        ];
        for (const input of refused)
            expect(schemas.addPersonParams.safeParse(input).success).toBe(false);
        expect(
            schemas.findPeopleParams.safeParse({
                github_id: 1,
                balance: true,
                avatar: Uint8Array.of(1),
                active: 1,
            }).success,
        ).toBe(true);
        expect(schemas.listNotesParams.safeParse({ owner_id: 1, page_size: 2.5 }).success).toBe(
            false,
        );
        await expect(queries.listNotes.run(db, { owner_id: 1, page_size: 2.5 })).rejects.toThrow(
            /integer/,
        );
    });

    test("rows(…) takes rows whose optional members fall back to the column default", async () => {
        const params = schemas.addPeopleParams.parse({
            people: [
                { name: "Ken", email: null },
                { name: "Barbara", handle: "barb" },
            ],
        });
        const added = schemas.addPeopleResult.parse(await queries.addPeople.run(db, params));
        expect(added.map(({ name, email, handle }) => ({ name, email, handle }))).toEqual([
            { name: "Ken", email: null, handle: "anon" },
            { name: "Barbara", email: null, handle: "barb" },
        ]);
        expect(
            schemas.addPeopleParams.safeParse({ people: [{ name: "Ken", handle: null }] }).success,
        ).toBe(false);
        expect(
            schemas.addPeopleParams.safeParse({ people: [{ name: "Ken", name_upper: "KEN" }] })
                .success,
        ).toBe(false);
    });

    test("a JSON Schema cast checks the document as Reylo does", async () => {
        const params = schemas.putSettingParams.parse({
            key: "theme",
            value: { x: 2n ** 60n, button: "left", ratio: null },
        });
        const setting = schemas.putSettingResult.parse(await queries.putSetting.run(db, params));
        expect(JSON.parse(setting.value ?? "")).toEqual({
            x: 1152921504606846976,
            button: "left",
            ratio: null,
        });

        for (const value of [
            { x: 1.5 },
            { x: 2n ** 63n },
            { button: "left" },
            { x: 1, button: "middle" },
            { x: 1, other: true },
        ]) {
            expect(schemas.putSettingParams.safeParse({ key: "k", value }).success).toBe(false);
        }
        await expect(queries.putSetting.run(db, { key: "k", value: { x: 1.5 } })).rejects.toThrow();
        // SQLite reads a JSON integer past its 64 bits as a float, so Reylo refuses one.
        await expect(
            queries.putSetting.run(db, { key: "k", value: { x: 2n ** 63n } }),
        ).rejects.toThrow(/64-bit integers/);

        // Without additionalProperties: false, other keys are the document's too.
        const open = schemas.putOpenSettingParams.parse({
            key: "open",
            value: { x: 1, y: [true] },
        });
        expect(open.value).toEqual({ x: 1, y: [true] });
        await queries.putOpenSetting.run(db, open);
    });
});

describe("table schemas", () => {
    test("Insert leaves out generated columns and takes defaults and NULL as optional", async () => {
        expect(schemas.peopleInsert.parse({ name: "Grace" })).toEqual({ name: "Grace" });
        for (const input of [
            {},
            { name: "Grace", active: null },
            { name: "Grace", name_upper: "GRACE" },
            { name: "Grace", email: undefined },
        ]) {
            expect(schemas.peopleInsert.safeParse(input).success).toBe(false);
        }
        // A row read back is a row that can be written again.
        const [ada] = schemas.selectPeopleResult.parse(await queries.selectPeople.run(db));
        if (ada === undefined) throw new Error("no people");
        const { name_upper: _upper, name_length: _length, ...writable } = ada;
        expect(schemas.peopleInsert.parse({ ...writable, id: 3, email: null })).toMatchObject({
            id: 3,
            github_id: 9007199254740993n,
        });
    });

    test("Update tells a column left out from one set to NULL, and takes no defaults", () => {
        expect(schemas.notesUpdate.parse({})).toEqual({});
        expect(schemas.notesUpdate.parse({ id: null })).toEqual({ id: null });
        expect(schemas.notesUpdate.safeParse({ title: null }).success).toBe(false);
        expect(schemas.notesUpdate.safeParse({ title: undefined }).success).toBe(false);
        expect(
            schemas.notesInsert.safeParse({ owner_id: 1, title: "T", created_at: 1, updated_at: 1 })
                .success,
        ).toBe(true);
        expect(
            schemas.notesInsert.safeParse({ owner_id: 1, created_at: 1, updated_at: 1 }).success,
        ).toBe(false);
        expect(schemas.ordersInsert.parse({ person_id: 1, total_cents: 1 })).toEqual({
            person_id: 1,
            total_cents: 1,
        });
        expect(
            schemas.ordersSelect.safeParse({
                id: 1,
                person_id: 1,
                total_cents: 1.5,
                status: "open",
                receipt: null,
                extra: null,
                ratio: 0.5,
            }).success,
        ).toBe(false);
    });
});
