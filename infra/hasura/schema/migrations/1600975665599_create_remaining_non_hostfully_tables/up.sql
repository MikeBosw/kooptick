CREATE TABLE activity_revision ( revision serial NOT NULL, revision_ts TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), LIKE activity );

ALTER TABLE activity_revision
    ADD CONSTRAINT "activity_revision_id_fkey"
        FOREIGN KEY ("id") REFERENCES activity("id")
            ON UPDATE RESTRICT ON DELETE RESTRICT;

ALTER TABLE ONLY activity_revision
    ADD CONSTRAINT activity_revision_pkey PRIMARY KEY (id, revision);

CREATE OR REPLACE FUNCTION insert_activity_revision() RETURNS TRIGGER AS $activity_upsert$
    BEGIN
        INSERT INTO activity_revision SELECT nextval(pg_get_serial_sequence('activity_revision', 'revision')), now(), NEW.*;
        RETURN NEW;
    END;
$activity_upsert$ LANGUAGE plpgsql;

CREATE TRIGGER activity_revision_trigger
AFTER INSERT OR UPDATE ON activity
FOR EACH ROW EXECUTE PROCEDURE insert_activity_revision();

CREATE TABLE booking_revision ( revision serial NOT NULL, revision_ts TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), LIKE booking );

ALTER TABLE booking_revision
    ADD CONSTRAINT "booking_revision_id_fkey"
        FOREIGN KEY ("id") REFERENCES booking("id")
            ON UPDATE RESTRICT ON DELETE RESTRICT;

ALTER TABLE ONLY booking_revision
    ADD CONSTRAINT booking_revision_pkey PRIMARY KEY (id, revision);

CREATE OR REPLACE FUNCTION insert_booking_revision() RETURNS TRIGGER AS $booking_upsert$
    BEGIN
        INSERT INTO booking_revision SELECT nextval(pg_get_serial_sequence('booking_revision', 'revision')), now(), NEW.*;
        RETURN NEW;
    END;
$booking_upsert$ LANGUAGE plpgsql;

CREATE TRIGGER booking_revision_trigger
AFTER INSERT OR UPDATE ON booking
FOR EACH ROW EXECUTE PROCEDURE insert_booking_revision();

CREATE TABLE client_revision ( revision serial NOT NULL, revision_ts TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), LIKE client );

ALTER TABLE client_revision
    ADD CONSTRAINT "client_revision_id_fkey"
        FOREIGN KEY ("id") REFERENCES client("id")
            ON UPDATE RESTRICT ON DELETE RESTRICT;

ALTER TABLE ONLY client_revision
    ADD CONSTRAINT client_revision_pkey PRIMARY KEY (id, revision);

CREATE OR REPLACE FUNCTION insert_client_revision() RETURNS TRIGGER AS $client_upsert$
    BEGIN
        INSERT INTO client_revision SELECT nextval(pg_get_serial_sequence('client_revision', 'revision')), now(), NEW.*;
        RETURN NEW;
    END;
$client_upsert$ LANGUAGE plpgsql;

CREATE TRIGGER client_revision_trigger
AFTER INSERT OR UPDATE ON client
FOR EACH ROW EXECUTE PROCEDURE insert_client_revision();

CREATE TABLE invoice_revision ( revision serial NOT NULL, revision_ts TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), LIKE invoice );

ALTER TABLE invoice_revision
    ADD CONSTRAINT "invoice_revision_id_fkey"
        FOREIGN KEY ("id") REFERENCES invoice("id")
            ON UPDATE RESTRICT ON DELETE RESTRICT;

ALTER TABLE ONLY invoice_revision
    ADD CONSTRAINT invoice_revision_pkey PRIMARY KEY (id, revision);

CREATE OR REPLACE FUNCTION insert_invoice_revision() RETURNS TRIGGER AS $invoice_upsert$
    BEGIN
        INSERT INTO invoice_revision SELECT nextval(pg_get_serial_sequence('invoice_revision', 'revision')), now(), NEW.*;
        RETURN NEW;
    END;
$invoice_upsert$ LANGUAGE plpgsql;

CREATE TRIGGER invoice_revision_trigger
AFTER INSERT OR UPDATE ON invoice
FOR EACH ROW EXECUTE PROCEDURE insert_invoice_revision();

CREATE TABLE invoice_activity_revision ( revision serial NOT NULL, revision_ts TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), LIKE invoice_activity );

ALTER TABLE invoice_activity_revision
    ADD CONSTRAINT "invoice_activity_revision_id_fkey"
        FOREIGN KEY ("id") REFERENCES invoice_activity("id")
            ON UPDATE RESTRICT ON DELETE RESTRICT;

ALTER TABLE ONLY invoice_activity_revision
    ADD CONSTRAINT invoice_activity_revision_pkey PRIMARY KEY (id, revision);

CREATE OR REPLACE FUNCTION insert_invoice_activity_revision() RETURNS TRIGGER AS $invoice_activity_upsert$
    BEGIN
        INSERT INTO invoice_activity_revision SELECT nextval(pg_get_serial_sequence('invoice_activity_revision', 'revision')), now(), NEW.*;
        RETURN NEW;
    END;
$invoice_activity_upsert$ LANGUAGE plpgsql;

CREATE TRIGGER invoice_activity_revision_trigger
AFTER INSERT OR UPDATE ON invoice_activity
FOR EACH ROW EXECUTE PROCEDURE insert_invoice_activity_revision();

CREATE TABLE invoice_booking_revision ( revision serial NOT NULL, revision_ts TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), LIKE invoice_booking );

ALTER TABLE invoice_booking_revision
    ADD CONSTRAINT "invoice_booking_revision_id_fkey"
        FOREIGN KEY ("id") REFERENCES invoice_booking("id")
            ON UPDATE RESTRICT ON DELETE RESTRICT;

ALTER TABLE ONLY invoice_booking_revision
    ADD CONSTRAINT invoice_booking_revision_pkey PRIMARY KEY (id, revision);

CREATE OR REPLACE FUNCTION insert_invoice_booking_revision() RETURNS TRIGGER AS $invoice_booking_upsert$
    BEGIN
        INSERT INTO invoice_booking_revision SELECT nextval(pg_get_serial_sequence('invoice_booking_revision', 'revision')), now(), NEW.*;
        RETURN NEW;
    END;
$invoice_booking_upsert$ LANGUAGE plpgsql;

CREATE TRIGGER invoice_booking_revision_trigger
AFTER INSERT OR UPDATE ON invoice_booking
FOR EACH ROW EXECUTE PROCEDURE insert_invoice_booking_revision();

CREATE TABLE kooptian_revision ( revision serial NOT NULL, revision_ts TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), LIKE kooptian );

ALTER TABLE kooptian_revision
    ADD CONSTRAINT "kooptian_revision_id_fkey"
        FOREIGN KEY ("id") REFERENCES kooptian("id")
            ON UPDATE RESTRICT ON DELETE RESTRICT;

ALTER TABLE ONLY kooptian_revision
    ADD CONSTRAINT kooptian_revision_pkey PRIMARY KEY (id, revision);

CREATE OR REPLACE FUNCTION insert_kooptian_revision() RETURNS TRIGGER AS $kooptian_upsert$
    BEGIN
        INSERT INTO kooptian_revision SELECT nextval(pg_get_serial_sequence('kooptian_revision', 'revision')), now(), NEW.*;
        RETURN NEW;
    END;
$kooptian_upsert$ LANGUAGE plpgsql;

CREATE TRIGGER kooptian_revision_trigger
AFTER INSERT OR UPDATE ON kooptian
FOR EACH ROW EXECUTE PROCEDURE insert_kooptian_revision();
