SELECT count(*) AS people, max(score) AS best_score, :offset::integer + 1 AS next
FROM people;
