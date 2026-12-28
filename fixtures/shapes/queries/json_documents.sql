SELECT json_object() AS empty_object,
    json_array() AS empty_array,
    json_array(nick, NULL, 1.5) AS mixed,
    json_object('document', json('{"a":1}')) AS document,
    (SELECT json_group_object(name, id) FROM people) AS ids_by_name
FROM people
WHERE id = :id;
