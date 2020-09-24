CREATE TABLE hostfully_booking_lead_revision ( revision serial NOT NULL, revision_ts TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), LIKE hostfully_booking_lead );

ALTER TABLE hostfully_booking_lead_revision
    ADD CONSTRAINT "hostfully_booking_lead_revision_id_fkey"
        FOREIGN KEY ("kooptick_id") REFERENCES hostfully_booking_lead("kooptick_id")
            ON UPDATE RESTRICT ON DELETE RESTRICT;

ALTER TABLE ONLY hostfully_booking_lead_revision
    ADD CONSTRAINT hostfully_booking_lead_revision_pkey PRIMARY KEY (kooptick_id, revision);

CREATE OR REPLACE FUNCTION insert_hostfully_booking_lead_revision() RETURNS TRIGGER AS $hostfully_booking_lead_upsert$
    BEGIN
        INSERT INTO hostfully_booking_lead_revision SELECT nextval(pg_get_serial_sequence('hostfully_booking_lead_revision', 'revision')), now(), NEW.*;
        RETURN NEW;
    END;
$hostfully_booking_lead_upsert$ LANGUAGE plpgsql;

CREATE TRIGGER hostfully_booking_lead_revision_trigger
AFTER INSERT OR UPDATE ON hostfully_booking_lead
FOR EACH ROW EXECUTE PROCEDURE insert_hostfully_booking_lead_revision();

CREATE TABLE hostfully_booking_order_revision ( revision serial NOT NULL, revision_ts TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), LIKE hostfully_booking_order );

ALTER TABLE hostfully_booking_order_revision
    ADD CONSTRAINT "hostfully_booking_order_revision_id_fkey"
        FOREIGN KEY ("kooptick_id") REFERENCES hostfully_booking_order("kooptick_id")
            ON UPDATE RESTRICT ON DELETE RESTRICT;

ALTER TABLE ONLY hostfully_booking_order_revision
    ADD CONSTRAINT hostfully_booking_order_revision_pkey PRIMARY KEY (kooptick_id, revision);

CREATE OR REPLACE FUNCTION insert_hostfully_booking_order_revision() RETURNS TRIGGER AS $hostfully_booking_order_upsert$
    BEGIN
        INSERT INTO hostfully_booking_order_revision SELECT nextval(pg_get_serial_sequence('hostfully_booking_order_revision', 'revision')), now(), NEW.*;
        RETURN NEW;
    END;
$hostfully_booking_order_upsert$ LANGUAGE plpgsql;

CREATE TRIGGER hostfully_booking_order_revision_trigger
AFTER INSERT OR UPDATE ON hostfully_booking_order
FOR EACH ROW EXECUTE PROCEDURE insert_hostfully_booking_order_revision();

CREATE TABLE hostfully_client_revision ( revision serial NOT NULL, revision_ts TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), LIKE hostfully_client );

ALTER TABLE hostfully_client_revision
    ADD CONSTRAINT "hostfully_client_revision_id_fkey"
        FOREIGN KEY ("kooptick_id") REFERENCES hostfully_client("kooptick_id")
            ON UPDATE RESTRICT ON DELETE RESTRICT;

ALTER TABLE ONLY hostfully_client_revision
    ADD CONSTRAINT hostfully_client_revision_pkey PRIMARY KEY (kooptick_id, revision);

CREATE OR REPLACE FUNCTION insert_hostfully_client_revision() RETURNS TRIGGER AS $hostfully_client_upsert$
    BEGIN
        INSERT INTO hostfully_client_revision SELECT nextval(pg_get_serial_sequence('hostfully_client_revision', 'revision')), now(), NEW.*;
        RETURN NEW;
    END;
$hostfully_client_upsert$ LANGUAGE plpgsql;

CREATE TRIGGER hostfully_client_revision_trigger
AFTER INSERT OR UPDATE ON hostfully_client
FOR EACH ROW EXECUTE PROCEDURE insert_hostfully_client_revision();
