INSERT INTO people (name, email, nick, github_id, active, score, balance, born, avatar, misc)
VALUES (:name, :email, :nick, :github_id, :active, :score, :balance, :born, :avatar, :misc::text)
RETURNING id, name, handle, active, created_at, name_upper;
