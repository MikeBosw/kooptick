ALTER TABLE ONLY "public"."invoice_email" ALTER COLUMN "invoice_id" SET DEFAULT uuid_generate_v4();
