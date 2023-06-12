UPDATE kubscription_tier SET name = concat(upper(substring(id::text, 1, 1)), lower(substring(id::text, 2)));
