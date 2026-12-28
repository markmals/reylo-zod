INSERT INTO settings ("key", "value")
VALUES (:key, :value::json('{"type":"object","properties":{"x":{"type":"integer"}},"required":["x"]}'));
