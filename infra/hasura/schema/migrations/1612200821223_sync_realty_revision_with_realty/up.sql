UPDATE realty_revision
SET hostfully_revision = realty.hostfully_revision
FROM realty
WHERE realty.id = realty_revision.id;
