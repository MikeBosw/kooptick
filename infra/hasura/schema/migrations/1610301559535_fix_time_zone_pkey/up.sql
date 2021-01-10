ALTER TABLE time_zone DROP CONSTRAINT time_zone_pkey;
ALTER TABLE time_zone ADD PRIMARY KEY (latitude, longitude);
