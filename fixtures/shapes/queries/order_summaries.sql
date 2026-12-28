SELECT p.name,
    json_object('total_cents', o.total_cents, 'active', p.active, 'score', p.score,
        'pair', json_array(o.id, o.status), 'flags', json_object('big', o.total_cents > 100)) AS summary,
    (SELECT json_group_array(id) FROM orders WHERE person_id = p.id) AS order_ids,
    json_extract(p.nick, '$.a') AS extracted,
    CASE WHEN o.total_cents > 100 THEN 'big' ELSE 'small' END AS size,
    'order' AS kind,
    o.total_cents > 100 AS is_big,
    CASE WHEN o.status = 'open' THEN 1 ELSE 2 END AS code
FROM orders o
JOIN people p ON p.id = o.person_id
ORDER BY o.id;
