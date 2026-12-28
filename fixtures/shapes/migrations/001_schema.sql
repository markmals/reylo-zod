-- Not STRICT: a column holds any value, which Reylo reads by its declared type's affinity.
CREATE TABLE people (
    id integer PRIMARY KEY,
    name text NOT NULL,
    email text UNIQUE,
    nick varchar(40),
    github_id bigint,
    active boolean NOT NULL DEFAULT 1,
    score real,
    balance numeric,
    born date,
    avatar blob,
    misc,
    handle text NOT NULL DEFAULT 'anon',
    created_at text NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    name_upper text GENERATED ALWAYS AS (upper(name)) VIRTUAL,
    name_length integer GENERATED ALWAYS AS (length(name)) STORED
);

-- The template server's notes: a TEXT PRIMARY KEY without NOT NULL takes NULL in SQLite.
CREATE TABLE notes (
    id text PRIMARY KEY,
    owner_id integer NOT NULL REFERENCES people (id) ON DELETE CASCADE,
    title text NOT NULL,
    body text NOT NULL DEFAULT '',
    created_at integer NOT NULL,
    updated_at integer NOT NULL
);

CREATE TABLE orders (
    id integer PRIMARY KEY AUTOINCREMENT,
    person_id integer NOT NULL REFERENCES people (id),
    total_cents integer NOT NULL,
    status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed')),
    receipt blob,
    extra any,
    ratio real NOT NULL DEFAULT 0.5
) STRICT;

CREATE TABLE settings (
    "key" text PRIMARY KEY,
    "value" text,
    "has space" integer,
    "quote""d" text,
    "select" text,
    "constructor" text
) WITHOUT ROWID;

CREATE VIEW people_names AS SELECT id, name FROM people;
