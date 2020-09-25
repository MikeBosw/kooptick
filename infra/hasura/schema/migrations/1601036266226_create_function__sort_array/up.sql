CREATE OR REPLACE FUNCTION sort_array(anyarray) RETURNS anyarray AS $$
    SELECT array_agg(DISTINCT n ORDER BY n) FROM unnest($1) AS t(n);
$$ LANGUAGE SQL IMMUTABLE;
