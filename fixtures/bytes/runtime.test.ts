import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { beforeEach, expect, test } from "vitest";

import * as queries from "./queries.gen.ts";
import * as schemas from "./schemas.gen.ts";

let db: DatabaseSync;

beforeEach(() => {
    db = new DatabaseSync(":memory:");
    db.exec(readFileSync(new URL("migrations/001_schema.sql", import.meta.url), "utf8"));
    db.exec("INSERT INTO attachments (content) VALUES (x'00ff'), (NULL)");
});

test("with js.codecs.bytes: string, a BLOB is its base64 in parameters and results", async () => {
    const params = schemas.addFileParams.parse({ name: "a.bin", data: "+/8B" });
    const added = schemas.addFileResult.parse(await queries.addFile.run(db, params));
    expect(added).toEqual({ id: 1, data: "+/8B", thumbnail: null });
    expect(schemas.getFileResult.parse(await queries.getFile.run(db, { id: 1 }))).toEqual({
        ...added,
        name: "a.bin",
    });
    expect(schemas.listAttachmentsResult.parse(await queries.listAttachments.run(db))).toEqual([
        { id: 1, content: "AP8=" },
        { id: 2, content: null },
    ]);
});

test("bytes as anything but base64 text are refused", () => {
    for (const data of [Uint8Array.of(1), "not base64!", "-_8B"]) {
        expect(schemas.addFileParams.safeParse({ name: "a.bin", data }).success).toBe(false);
    }
    expect(
        schemas.filesSelect.safeParse({ id: 1, name: "a", data: Uint8Array.of(1), thumbnail: null })
            .success,
    ).toBe(false);
});
