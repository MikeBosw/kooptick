CREATE OR REPLACE VIEW "public"."invoice_activities_dates_view" AS 
 SELECT invoice.id AS invoice_id,
    ar.id AS activity_id,
    ar.revision AS activity_revision,
    ia.happened_ts,
    k.username,
    invoice.reportable,
    invoice.client_id
   FROM (((invoice
     JOIN invoice_activity ia ON ((invoice.id = ia.invoice_id)))
     JOIN activity_revision ar ON (((ia.activity_id = ar.id) AND (ia.activity_revision = ar.revision))))
     JOIN kooptian k ON ((ar.kooptian_id = k.id)))
  WHERE ( (NOT invoice.deleted) AND (NOT ia.deleted_from_invoice) );
