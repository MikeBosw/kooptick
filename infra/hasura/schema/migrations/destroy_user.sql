BEGIN;
delete from invoice_booking_revision where invoice_id in (
    select invoice.id
    from invoice
             inner join client on invoice.client_id = client.id
             inner join kooptian on client.kooptian_id = kooptian.id
    where username = 'mb@kooptick.com'
);
delete from invoice_booking where invoice_id in (
    select invoice.id
    from invoice
             inner join client on invoice.client_id = client.id
             inner join kooptian on client.kooptian_id = kooptian.id
    where username = 'mb@kooptick.com'
);
delete from invoice_activity_revision where invoice_id in (
    select invoice.id
    from invoice
             inner join client on invoice.client_id = client.id
             inner join kooptian on client.kooptian_id = kooptian.id
    where username = 'mb@kooptick.com'
);
delete from invoice_activity where invoice_id in (
    select invoice.id
    from invoice
             inner join client on invoice.client_id = client.id
             inner join kooptian on client.kooptian_id = kooptian.id
    where username = 'mb@kooptick.com'
);
delete from invoice_revision where id in (
    select invoice.id
    from invoice
             inner join client on invoice.client_id = client.id
             inner join kooptian k on client.kooptian_id = k.id
    where k.username = 'mb@kooptick.com'
);
delete from invoice where id in (
    select invoice.id
    from invoice
             inner join client on invoice.client_id = client.id
             inner join kooptian k on client.kooptian_id = k.id
    where k.username = 'mb@kooptick.com'
);
delete from invoice_valuation_revision where kooptian_id in (
    select id from kooptian where username = 'mb@kooptick.com'
);
delete from invoice_valuation where kooptian_id in (
    select id from kooptian where username = 'mb@kooptick.com'
);
delete from activity_revision where kooptian_id in (
    select id from kooptian where username = 'mb@kooptick.com'
);
delete from activity where kooptian_id in (
    select id from kooptian where username = 'mb@kooptick.com'
);
delete from import_state_blob_revision where import_request_id in (
    select ir.id
    from import_request ir
             inner join kooptian k on ir.kooptian_id = k.id
    where username = 'mb@kooptick.com'
);
delete from import_state where import_request_id in (
    select ir.id
    from import_request ir
             inner join kooptian k on ir.kooptian_id = k.id
    where username = 'mb@kooptick.com'
);
delete from import_request where kooptian_id in (
    select id from kooptian where username = 'mb@kooptick.com'
);
delete from booking_revision where id in (
    select b.id
    from booking b
             inner join realty r on b.realty_id = r.id
             inner join kooptian k on r.kooptian_id = k.id
    where username = 'mb@kooptick.com'
);
delete from booking where id in (
    select b.id
    from booking b
             inner join realty r on b.realty_id = r.id
             inner join kooptian k on r.kooptian_id = k.id
    where username = 'mb@kooptick.com'
);
delete from realty_revision where kooptian_id in (
    select id from kooptian where username = 'mb@kooptick.com'
);
delete from realty where kooptian_id in (
    select id from kooptian where username = 'mb@kooptick.com'
);
delete from client_revision where kooptian_id in (
    select id from kooptian where username = 'mb@kooptick.com'
);
delete from client where kooptian_id in (
    select id from kooptian where username = 'mb@kooptick.com'
);
delete from booking_valuation_revision where kooptian_id in (
    select id from kooptian where username = 'mb@kooptick.com'
);
delete from booking_valuation where kooptian_id in (
    select id from kooptian where username = 'mb@kooptick.com'
);
delete from hostfully_realty_revision where hostfully_id in (
    select hr.hostfully_id
    from realty r
             inner join hostfully_realty hr on r.hostfully_id = hr.hostfully_id
             inner join kooptian k on r.kooptian_id = k.id
    where username = 'mb@kooptick.com'
);
delete from hostfully_realty where hostfully_id in (
    select h.hostfully_id
    from realty r
             inner join hostfully_realty h on r.hostfully_id = h.hostfully_id
             inner join kooptian k on r.kooptian_id = k.id
    where username = 'mb@kooptick.com'
);

delete from hostfully_client_revision where hostfully_id in (
    select h.hostfully_id
    from client c
             inner join hostfully_client h on c.hostfully_id = h.hostfully_id
             inner join kooptian k on c.kooptian_id = k.id
    where username = 'mb@kooptick.com'
);
delete from hostfully_client where hostfully_id in (
    select h.hostfully_id
    from client c
             inner join hostfully_client h on c.hostfully_id = h.hostfully_id
             inner join kooptian k on c.kooptian_id = k.id
    where username = 'mb@kooptick.com'
);
delete from hostfully_booking_order_revision where hostfully_id in (
    select h.hostfully_id
    from booking b
             inner join hostfully_booking_order h on b.hostfully_order_id = h.hostfully_id
             inner join realty r on b.realty_id = r.id
             inner join kooptian k on r.kooptian_id = k.id
    where username = 'mb@kooptick.com'
);
delete from hostfully_booking_order where hostfully_id in (
    select h.hostfully_id
    from booking b
             inner join hostfully_booking_order h on b.hostfully_order_id = h.hostfully_id
             inner join realty r on b.realty_id = r.id
             inner join kooptian k on r.kooptian_id = k.id
    where username = 'mb@kooptick.com'
);
delete from hostfully_booking_lead_revision where hostfully_id in (
    select h.hostfully_id
    from booking b
             inner join hostfully_booking_lead h on b.hostfully_lead_id = h.hostfully_id
             inner join realty r on b.realty_id = r.id
             inner join kooptian k on r.kooptian_id = k.id
    where username = 'mb@kooptick.com'
);
delete from hostfully_booking_lead where hostfully_id in (
    select h.hostfully_id
    from booking b
             inner join hostfully_booking_lead h on b.hostfully_lead_id = h.hostfully_id
             inner join realty r on b.realty_id = r.id
             inner join kooptian k on r.kooptian_id = k.id
    where username = 'mb@kooptick.com'
);
delete from import_state_blob_revision where import_request_id in (
    select import_request_id
    from import_request
             inner join kooptian k on import_request.kooptian_id = k.id
    where username = 'mb@kooptick.com'
);
delete from import_state where import_request_id in (
    select import_request_id
    from import_request
             inner join kooptian k on import_request.kooptian_id = k.id
    where username = 'mb@kooptick.com'
);
delete from import_request where id in (
    select r.id
    from import_request r
             inner join kooptian k on import_request.kooptian_id = k.id
    where username = 'mb@kooptick.com'
);
COMMIT;
