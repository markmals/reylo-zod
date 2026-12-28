// Written by reylo-zod from Reylo's descriptors: edit the SQL and run `reylo generate` again, never this file.
import * as z from "zod";

// #region table "attachments"
/** A row of table "attachments", as a query of its columns returns it. */
export const attachmentsSelect = z.strictObject({
  id: z.int(),
  content: z.base64().nullable(),
});
/** A row to insert into table "attachments": a column with a default, or one that takes NULL, may be left out. */
export const attachmentsInsert = z.strictObject({
  id: z.int().exactOptional(),
  content: z.base64().nullable().exactOptional(),
});
/** Changes to a row of table "attachments": a column left out keeps its value, and null clears a column that takes NULL. */
export const attachmentsUpdate = z.strictObject({
  id: z.int().exactOptional(),
  content: z.base64().nullable().exactOptional(),
});
// #endregion

// #region table "files"
/** A row of table "files", as a query of its columns returns it. */
export const filesSelect = z.strictObject({
  id: z.int(),
  name: z.string(),
  data: z.base64(),
  thumbnail: z.base64().nullable(),
});
/** A row to insert into table "files": a column with a default, or one that takes NULL, may be left out. */
export const filesInsert = z.strictObject({
  id: z.int().exactOptional(),
  name: z.string(),
  data: z.base64(),
  thumbnail: z.base64().nullable().exactOptional(),
});
/** Changes to a row of table "files": a column left out keeps its value, and null clears a column that takes NULL. */
export const filesUpdate = z.strictObject({
  id: z.int().exactOptional(),
  name: z.string().exactOptional(),
  data: z.base64().exactOptional(),
  thumbnail: z.base64().nullable().exactOptional(),
});
// #endregion

// #region query "queries/add_file.sql"
/** The parameters "queries/add_file.sql" takes. */
export const addFileParams = z.strictObject({
  name: z.string(),
  data: z.base64(),
  thumbnail: z.base64().nullable().exactOptional(),
});
/** A row "queries/add_file.sql" returns. */
export const addFileRow = z.strictObject({
  id: z.int(),
  data: z.base64(),
  thumbnail: z.base64().nullable(),
});
/** What `.run()` returns for "queries/add_file.sql": its one row. */
export const addFileResult = addFileRow;
// #endregion

// #region query "queries/get_file.sql"
/** The parameters "queries/get_file.sql" takes. */
export const getFileParams = z.strictObject({
  id: z.int(),
});
/** A row "queries/get_file.sql" returns. */
export const getFileRow = z.strictObject({
  id: z.int(),
  name: z.string(),
  data: z.base64(),
  thumbnail: z.base64().nullable(),
});
/** What `.run()` returns for "queries/get_file.sql": its row, or null when no row matches. */
export const getFileResult = getFileRow.nullable();
// #endregion

// #region query "queries/list_attachments.sql"
/** The parameters "queries/list_attachments.sql" takes. */
export const listAttachmentsParams = z.strictObject({});
/** A row "queries/list_attachments.sql" returns. */
export const listAttachmentsRow = z.strictObject({
  id: z.int(),
  content: z.base64().nullable(),
});
/** What `.run()` returns for "queries/list_attachments.sql": its rows. */
export const listAttachmentsResult = z.array(listAttachmentsRow);
// #endregion
