CREATE TABLE files (
    id integer PRIMARY KEY,
    name text NOT NULL,
    data blob NOT NULL,
    thumbnail blob
) STRICT;

-- Not STRICT: the declared BLOB is a union of storage classes, read by its affinity.
CREATE TABLE attachments (
    id integer PRIMARY KEY,
    content blob
);
