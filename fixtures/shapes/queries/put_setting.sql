INSERT INTO settings ("key", "value")
VALUES (:key, :value::json('{"type":"object","properties":{"x":{"type":"integer"},"tags":{"type":"array","items":{"type":"string"}},"button":{"enum":["left","right"]},"ratio":{"type":["number","null"]}},"required":["x"],"additionalProperties":false}'))
RETURNING "key", "value", "has space", "quote""d", "select", "constructor";
