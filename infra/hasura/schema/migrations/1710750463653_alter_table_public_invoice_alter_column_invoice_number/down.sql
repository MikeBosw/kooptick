comment on column "public"."invoice"."invoice_number" is E'Due to the fact that multiple invoices were created with the same name, back in the day, this number is a double rather than an integer. The fractional portion allows us to uniquely number invoices whose names are the same.';
ALTER TABLE "public"."invoice" ALTER COLUMN "invoice_number" TYPE double precision;
