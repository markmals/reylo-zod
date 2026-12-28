SELECT id
FROM people
WHERE github_id = :github_id AND balance = :balance AND avatar = :avatar AND active = :active;
