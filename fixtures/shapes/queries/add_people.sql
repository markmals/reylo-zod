INSERT INTO people :people::rows(name text NOT NULL, email text, handle? text NOT NULL)
RETURNING id, name, email, handle;
