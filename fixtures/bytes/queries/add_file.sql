INSERT INTO files (name, data, thumbnail) VALUES (:name, :data, :thumbnail)
RETURNING id, data, thumbnail;
