CREATE UNIQUE INDEX realty_unique_id_hostfully ON realty (id_hostfully)
WHERE trim(id_hostfully) <> '';
