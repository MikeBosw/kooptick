WITH latest_revisions AS (
    SELECT hostfully_id, max(revision) AS revision FROM hostfully_realty_revision GROUP BY hostfully_id
)
UPDATE realty
SET hostfully_revision = latest_revisions.revision
FROM latest_revisions
WHERE latest_revisions.hostfully_id = realty.hostfully_id;
