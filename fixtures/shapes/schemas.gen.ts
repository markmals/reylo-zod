// Written by reylo-zod from Reylo's descriptors: edit the SQL and run `reylo generate` again, never this file.
import * as z from "zod";

/** A number SQLite holds: any double but NaN, which SQLite stores as NULL. */
const sqliteNumber = z.union([z.number(), z.literal([Infinity, -Infinity])]);

/** A BLOB, as Reylo reads and binds one. */
const sqliteBlob = z.custom<Uint8Array>((value) => value instanceof Uint8Array, "Expected a Uint8Array");

// #region table "notes"
/** A row of table "notes", as a query of its columns returns it. */
export const notesSelect = z.strictObject({
  id: z.string().nullable(),
  owner_id: sqliteNumber,
  title: z.string(),
  body: z.string(),
  created_at: sqliteNumber,
  updated_at: sqliteNumber,
});
/** A row to insert into table "notes": a column with a default, or one that takes NULL, may be left out. */
export const notesInsert = z.strictObject({
  id: z.string().nullable().exactOptional(),
  owner_id: sqliteNumber,
  title: z.string(),
  body: z.string().exactOptional(),
  created_at: sqliteNumber,
  updated_at: sqliteNumber,
});
/** Changes to a row of table "notes": a column left out keeps its value, and null clears a column that takes NULL. */
export const notesUpdate = z.strictObject({
  id: z.string().nullable().exactOptional(),
  owner_id: sqliteNumber.exactOptional(),
  title: z.string().exactOptional(),
  body: z.string().exactOptional(),
  created_at: sqliteNumber.exactOptional(),
  updated_at: sqliteNumber.exactOptional(),
});
// #endregion

// #region table "orders"
/** A row of table "orders", as a query of its columns returns it. */
export const ordersSelect = z.strictObject({
  id: z.int(),
  person_id: z.int(),
  total_cents: z.int(),
  status: z.string(),
  receipt: sqliteBlob.nullable(),
  extra: z.unknown(),
  ratio: sqliteNumber,
});
/** A row to insert into table "orders": a column with a default, or one that takes NULL, may be left out. */
export const ordersInsert = z.strictObject({
  id: z.int().exactOptional(),
  person_id: z.int(),
  total_cents: z.int(),
  status: z.string().exactOptional(),
  receipt: sqliteBlob.nullable().exactOptional(),
  extra: z.unknown().exactOptional(),
  ratio: sqliteNumber.exactOptional(),
});
/** Changes to a row of table "orders": a column left out keeps its value, and null clears a column that takes NULL. */
export const ordersUpdate = z.strictObject({
  id: z.int().exactOptional(),
  person_id: z.int().exactOptional(),
  total_cents: z.int().exactOptional(),
  status: z.string().exactOptional(),
  receipt: sqliteBlob.nullable().exactOptional(),
  extra: z.unknown().exactOptional(),
  ratio: sqliteNumber.exactOptional(),
});
// #endregion

// #region table "people"
/** A row of table "people", as a query of its columns returns it. */
export const peopleSelect = z.strictObject({
  id: z.int(),
  name: z.string(),
  email: z.string().nullable(),
  nick: z.string().nullable(),
  github_id: z.int64().nullable(),
  active: z.boolean(),
  score: sqliteNumber.nullable(),
  balance: z.union([sqliteNumber, z.string()]).nullable(),
  born: z.union([sqliteNumber, z.string()]).nullable(),
  avatar: sqliteBlob.nullable(),
  misc: z.unknown(),
  handle: z.string(),
  created_at: z.string(),
  name_upper: z.string().nullable(),
  name_length: sqliteNumber.nullable(),
});
/** A row to insert into table "people": a column with a default, or one that takes NULL, may be left out. */
export const peopleInsert = z.strictObject({
  id: z.int().exactOptional(),
  name: z.string(),
  email: z.string().nullable().exactOptional(),
  nick: z.string().nullable().exactOptional(),
  github_id: z.int64().nullable().exactOptional(),
  active: z.boolean().exactOptional(),
  score: sqliteNumber.nullable().exactOptional(),
  balance: z.union([sqliteNumber, z.string()]).nullable().exactOptional(),
  born: z.union([sqliteNumber, z.string()]).nullable().exactOptional(),
  avatar: sqliteBlob.nullable().exactOptional(),
  misc: z.unknown().exactOptional(),
  handle: z.string().exactOptional(),
  created_at: z.string().exactOptional(),
});
/** Changes to a row of table "people": a column left out keeps its value, and null clears a column that takes NULL. */
export const peopleUpdate = z.strictObject({
  id: z.int().exactOptional(),
  name: z.string().exactOptional(),
  email: z.string().nullable().exactOptional(),
  nick: z.string().nullable().exactOptional(),
  github_id: z.int64().nullable().exactOptional(),
  active: z.boolean().exactOptional(),
  score: sqliteNumber.nullable().exactOptional(),
  balance: z.union([sqliteNumber, z.string()]).nullable().exactOptional(),
  born: z.union([sqliteNumber, z.string()]).nullable().exactOptional(),
  avatar: sqliteBlob.nullable().exactOptional(),
  misc: z.unknown().exactOptional(),
  handle: z.string().exactOptional(),
  created_at: z.string().exactOptional(),
});
// #endregion

// #region table "people_names"
/** A row of view "people_names", as a query of its columns returns it. */
export const peopleNamesSelect = z.strictObject({
  id: z.int(),
  name: z.string(),
});
// #endregion

// #region table "settings"
/** A row of table "settings", as a query of its columns returns it. */
export const settingsSelect = z.strictObject({
  key: z.string(),
  value: z.string().nullable(),
  "has space": sqliteNumber.nullable(),
  "quote\"d": z.string().nullable(),
  select: z.string().nullable(),
  constructor: z.string().nullable(),
});
/** A row to insert into table "settings": a column with a default, or one that takes NULL, may be left out. */
export const settingsInsert = z.strictObject({
  key: z.string(),
  value: z.string().nullable().exactOptional(),
  "has space": sqliteNumber.nullable().exactOptional(),
  "quote\"d": z.string().nullable().exactOptional(),
  select: z.string().nullable().exactOptional(),
  constructor: z.string().nullable().exactOptional(),
});
/** Changes to a row of table "settings": a column left out keeps its value, and null clears a column that takes NULL. */
export const settingsUpdate = z.strictObject({
  key: z.string().exactOptional(),
  value: z.string().nullable().exactOptional(),
  "has space": sqliteNumber.nullable().exactOptional(),
  "quote\"d": z.string().nullable().exactOptional(),
  select: z.string().nullable().exactOptional(),
  constructor: z.string().nullable().exactOptional(),
});
// #endregion

// #region query "queries/add_order.sql"
/** The parameters "queries/add_order.sql" takes. */
export const addOrderParams = z.strictObject({
  person_id: z.int(),
  total_cents: z.int(),
  status: z.string(),
  receipt: sqliteBlob.nullable().exactOptional(),
});
/** What `.run()` returns for "queries/add_order.sql": nothing, since it returns no rows. */
export const addOrderResult = z.void();
// #endregion

// #region query "queries/add_people.sql"
/** The parameters "queries/add_people.sql" takes. */
export const addPeopleParams = z.strictObject({
  people: z.array(z.strictObject({
    name: z.string(),
    email: z.string().nullable().exactOptional(),
    handle: z.string().exactOptional(),
  })).readonly(),
});
/** A row "queries/add_people.sql" returns. */
export const addPeopleRow = z.strictObject({
  id: z.int(),
  name: z.string(),
  email: z.string().nullable(),
  handle: z.string(),
});
/** What `.run()` returns for "queries/add_people.sql": its rows. */
export const addPeopleResult = z.array(addPeopleRow);
// #endregion

// #region query "queries/add_person.sql"
/** The parameters "queries/add_person.sql" takes. */
export const addPersonParams = z.strictObject({
  name: z.string(),
  email: z.string().nullable().exactOptional(),
  nick: z.string().nullable().exactOptional(),
  github_id: z.union([z.int(), z.int64()]).nullable().exactOptional(),
  active: z.union([sqliteNumber, z.string(), z.boolean()]),
  score: sqliteNumber.nullable().exactOptional(),
  balance: z.union([sqliteNumber, z.string(), z.boolean()]).nullable().exactOptional(),
  born: z.union([sqliteNumber, z.string(), z.boolean()]).nullable().exactOptional(),
  avatar: sqliteBlob.nullable().exactOptional(),
  misc: z.string(),
});
/** A row "queries/add_person.sql" returns. */
export const addPersonRow = z.strictObject({
  id: z.int(),
  name: z.string(),
  handle: z.string(),
  active: z.boolean(),
  created_at: z.string(),
  name_upper: z.string().nullable(),
});
/** What `.run()` returns for "queries/add_person.sql": its one row. */
export const addPersonResult = addPersonRow;
// #endregion

// #region query "queries/count_people.sql"
/** The parameters "queries/count_people.sql" takes. */
export const countPeopleParams = z.strictObject({
  offset: z.int(),
});
/** A row "queries/count_people.sql" returns. */
export const countPeopleRow = z.strictObject({
  people: z.int(),
  best_score: sqliteNumber.nullable(),
  next: sqliteNumber,
});
/** What `.run()` returns for "queries/count_people.sql": its one row. */
export const countPeopleResult = countPeopleRow;
// #endregion

// #region query "queries/create_note.sql"
/** The parameters "queries/create_note.sql" takes. */
export const createNoteParams = z.strictObject({
  id: z.string().nullable().exactOptional(),
  owner_id: z.int(),
  title: z.string(),
  body: z.string(),
  now: z.int(),
});
/** A row "queries/create_note.sql" returns. */
export const createNoteRow = z.strictObject({
  id: z.string().nullable(),
  title: z.string(),
  body: z.string(),
  created_at: sqliteNumber,
  updated_at: sqliteNumber,
});
/** What `.run()` returns for "queries/create_note.sql": its one row. */
export const createNoteResult = createNoteRow;
// #endregion

// #region query "queries/delete_note.sql"
/** The parameters "queries/delete_note.sql" takes. */
export const deleteNoteParams = z.strictObject({
  owner_id: z.int(),
  id: z.string(),
});
/** A row "queries/delete_note.sql" returns. */
export const deleteNoteRow = z.strictObject({
  id: z.string().nullable(),
});
/** What `.run()` returns for "queries/delete_note.sql": its row, or null when no row matches. */
export const deleteNoteResult = deleteNoteRow.nullable();
// #endregion

// #region query "queries/echo_json.sql"
/** The parameters "queries/echo_json.sql" takes. */
export const echoJsonParams = z.strictObject({
  document: z.json(),
  maybe: z.json().nullable().exactOptional(),
});
/** A row "queries/echo_json.sql" returns. */
export const echoJsonRow = z.strictObject({
  document: z.string(),
  maybe: z.string().nullable(),
});
/** What `.run()` returns for "queries/echo_json.sql": its one row. */
export const echoJsonResult = echoJsonRow;
// #endregion

// #region query "queries/find_people.sql"
/** The parameters "queries/find_people.sql" takes. */
export const findPeopleParams = z.strictObject({
  github_id: z.union([z.int(), z.int64()]),
  balance: z.union([sqliteNumber, z.string(), z.boolean()]),
  avatar: sqliteBlob,
  active: z.union([sqliteNumber, z.string(), z.boolean()]),
});
/** A row "queries/find_people.sql" returns. */
export const findPeopleRow = z.strictObject({
  id: z.int(),
});
/** What `.run()` returns for "queries/find_people.sql": its rows. */
export const findPeopleResult = z.array(findPeopleRow);
// #endregion

// #region query "queries/get_URL_setting.sql"
/** The parameters "queries/get_URL_setting.sql" takes. */
export const getUrlSettingParams = z.strictObject({});
/** A row "queries/get_URL_setting.sql" returns. */
export const getUrlSettingRow = z.strictObject({
  value: z.string().nullable(),
});
/** What `.run()` returns for "queries/get_URL_setting.sql": its row, or null when no row matches. */
export const getUrlSettingResult = getUrlSettingRow.nullable();
// #endregion

// #region query "queries/get_note.sql"
/** The parameters "queries/get_note.sql" takes. */
export const getNoteParams = z.strictObject({
  owner_id: z.int(),
  id: z.string(),
});
/** A row "queries/get_note.sql" returns. */
export const getNoteRow = z.strictObject({
  id: z.string(),
  title: z.string(),
  body: z.string(),
  created_at: sqliteNumber,
  updated_at: sqliteNumber,
});
/** What `.run()` returns for "queries/get_note.sql": its row, or null when no row matches. */
export const getNoteResult = getNoteRow.nullable();
// #endregion

// #region query "queries/json_documents.sql"
/** The parameters "queries/json_documents.sql" takes. */
export const jsonDocumentsParams = z.strictObject({
  id: z.int(),
});
/** A row "queries/json_documents.sql" returns. */
export const jsonDocumentsRow = z.strictObject({
  empty_object: z.strictObject({}),
  empty_array: z.tuple([]),
  mixed: z.tuple([z.string().nullable(), z.json(), sqliteNumber]),
  document: z.strictObject({
    document: z.json(),
  }),
  ids_by_name: z.record(z.string(), z.int()),
});
/** What `.run()` returns for "queries/json_documents.sql": its row, or null when no row matches. */
export const jsonDocumentsResult = jsonDocumentsRow.nullable();
// #endregion

// #region query "queries/list-people.sql"
/** The parameters "queries/list-people.sql" takes. */
export const listPeopleParams = z.strictObject({
  pattern: z.string(),
});
/** A row "queries/list-people.sql" returns. */
export const listPeopleRow = z.strictObject({
  id: z.int(),
  name: z.string(),
});
/** What `.run()` returns for "queries/list-people.sql": its rows. */
export const listPeopleResult = z.array(listPeopleRow);
// #endregion

// #region query "queries/list_notes.sql"
/** The parameters "queries/list_notes.sql" takes. */
export const listNotesParams = z.strictObject({
  owner_id: z.int(),
  page_size: z.int(),
});
/** A row "queries/list_notes.sql" returns. */
export const listNotesRow = z.strictObject({
  id: z.string().nullable(),
  title: z.string(),
  body: z.string(),
  created_at: sqliteNumber,
  updated_at: sqliteNumber,
});
/** What `.run()` returns for "queries/list_notes.sql": its rows. */
export const listNotesResult = z.array(listNotesRow);
// #endregion

// #region query "queries/order_summaries.sql"
/** The parameters "queries/order_summaries.sql" takes. */
export const orderSummariesParams = z.strictObject({});
/** A row "queries/order_summaries.sql" returns. */
export const orderSummariesRow = z.strictObject({
  name: z.string(),
  summary: z.strictObject({
    total_cents: z.int(),
    active: z.union([sqliteNumber, z.string()]),
    score: sqliteNumber.nullable(),
    pair: z.tuple([z.int(), z.string()]),
    flags: z.strictObject({
      big: z.int(),
    }),
  }),
  order_ids: z.array(z.int()),
  extracted: z.unknown(),
  size: z.enum(["big", "small"]),
  kind: z.literal("order"),
  is_big: z.boolean(),
  code: z.literal([1, 2]),
});
/** What `.run()` returns for "queries/order_summaries.sql": its rows. */
export const orderSummariesResult = z.array(orderSummariesRow);
// #endregion

// #region query "queries/person_orders.sql"
/** The parameters "queries/person_orders.sql" takes. */
export const personOrdersParams = z.strictObject({
  active: z.union([sqliteNumber, z.string(), z.boolean()]),
});
/** A row "queries/person_orders.sql" returns. */
export const personOrdersRow = z.strictObject({
  person_id: z.int(),
  name: z.string(),
  order_id: z.int().nullable(),
  total_cents: z.int().nullable(),
  status: z.string().nullable(),
  receipt: sqliteBlob.nullable(),
  total: z.int(),
});
/** What `.run()` returns for "queries/person_orders.sql": its rows. */
export const personOrdersResult = z.array(personOrdersRow);
// #endregion

// #region query "queries/put_open_setting.sql"
/** The parameters "queries/put_open_setting.sql" takes. */
export const putOpenSettingParams = z.strictObject({
  key: z.string(),
  value: z.looseObject({
    x: z.union([z.int(), z.bigint()]),
  }).nullable().exactOptional(),
});
/** What `.run()` returns for "queries/put_open_setting.sql": nothing, since it returns no rows. */
export const putOpenSettingResult = z.void();
// #endregion

// #region query "queries/put_setting.sql"
/** The parameters "queries/put_setting.sql" takes. */
export const putSettingParams = z.strictObject({
  key: z.string(),
  value: z.strictObject({
    x: z.union([z.int(), z.bigint()]),
    tags: z.array(z.string()).exactOptional(),
    button: z.enum(["left", "right"]).exactOptional(),
    ratio: z.number().nullable().exactOptional(),
  }).nullable().exactOptional(),
});
/** A row "queries/put_setting.sql" returns. */
export const putSettingRow = z.strictObject({
  key: z.string(),
  value: z.string().nullable(),
  "has space": sqliteNumber.nullable(),
  "quote\"d": z.string().nullable(),
  select: z.string().nullable(),
  constructor: z.string().nullable(),
});
/** What `.run()` returns for "queries/put_setting.sql": its one row. */
export const putSettingResult = putSettingRow;
// #endregion

// #region query "queries/select_notes.sql"
/** The parameters "queries/select_notes.sql" takes. */
export const selectNotesParams = z.strictObject({});
/** A row "queries/select_notes.sql" returns. */
export const selectNotesRow = z.strictObject({
  id: z.string().nullable(),
  owner_id: sqliteNumber,
  title: z.string(),
  body: z.string(),
  created_at: sqliteNumber,
  updated_at: sqliteNumber,
});
/** What `.run()` returns for "queries/select_notes.sql": its rows. */
export const selectNotesResult = z.array(selectNotesRow);
// #endregion

// #region query "queries/select_orders.sql"
/** The parameters "queries/select_orders.sql" takes. */
export const selectOrdersParams = z.strictObject({});
/** A row "queries/select_orders.sql" returns. */
export const selectOrdersRow = z.strictObject({
  id: z.int(),
  person_id: z.int(),
  total_cents: z.int(),
  status: z.string(),
  receipt: sqliteBlob.nullable(),
  extra: z.unknown(),
  ratio: sqliteNumber,
});
/** What `.run()` returns for "queries/select_orders.sql": its rows. */
export const selectOrdersResult = z.array(selectOrdersRow);
// #endregion

// #region query "queries/select_people.sql"
/** The parameters "queries/select_people.sql" takes. */
export const selectPeopleParams = z.strictObject({});
/** A row "queries/select_people.sql" returns. */
export const selectPeopleRow = z.strictObject({
  id: z.int(),
  name: z.string(),
  email: z.string().nullable(),
  nick: z.string().nullable(),
  github_id: z.int64().nullable(),
  active: z.boolean(),
  score: sqliteNumber.nullable(),
  balance: z.union([sqliteNumber, z.string()]).nullable(),
  born: z.union([sqliteNumber, z.string()]).nullable(),
  avatar: sqliteBlob.nullable(),
  misc: z.unknown(),
  handle: z.string(),
  created_at: z.string(),
  name_upper: z.string().nullable(),
  name_length: sqliteNumber.nullable(),
});
/** What `.run()` returns for "queries/select_people.sql": its rows. */
export const selectPeopleResult = z.array(selectPeopleRow);
// #endregion

// #region query "queries/select_people_names.sql"
/** The parameters "queries/select_people_names.sql" takes. */
export const selectPeopleNamesParams = z.strictObject({});
/** A row "queries/select_people_names.sql" returns. */
export const selectPeopleNamesRow = z.strictObject({
  id: z.int(),
  name: z.string(),
});
/** What `.run()` returns for "queries/select_people_names.sql": its rows. */
export const selectPeopleNamesResult = z.array(selectPeopleNamesRow);
// #endregion

// #region query "queries/select_settings.sql"
/** The parameters "queries/select_settings.sql" takes. */
export const selectSettingsParams = z.strictObject({});
/** A row "queries/select_settings.sql" returns. */
export const selectSettingsRow = z.strictObject({
  key: z.string(),
  value: z.string().nullable(),
  "has space": sqliteNumber.nullable(),
  "quote\"d": z.string().nullable(),
  select: z.string().nullable(),
  constructor: z.string().nullable(),
});
/** What `.run()` returns for "queries/select_settings.sql": its rows. */
export const selectSettingsResult = z.array(selectSettingsRow);
// #endregion

// #region query "queries/update_note.sql"
/** The parameters "queries/update_note.sql" takes. */
export const updateNoteParams = z.strictObject({
  title: z.string().nullable().exactOptional(),
  body: z.string().nullable().exactOptional(),
  now: z.int(),
  owner_id: z.int(),
  id: z.string(),
});
/** A row "queries/update_note.sql" returns. */
export const updateNoteRow = z.strictObject({
  id: z.string().nullable(),
  title: z.string(),
  body: z.string(),
  created_at: sqliteNumber,
  updated_at: sqliteNumber,
});
/** What `.run()` returns for "queries/update_note.sql": its row, or null when no row matches. */
export const updateNoteResult = updateNoteRow.nullable();
// #endregion
