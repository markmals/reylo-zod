SELECT p.id AS person_id, p.name, o.id AS order_id, o.total_cents, o.status, o.receipt,
    count(*) OVER () AS total
FROM people p
LEFT JOIN orders o ON o.person_id = p.id
WHERE p.active = :active
ORDER BY p.id, o.id;
