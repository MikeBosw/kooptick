/* We've had a bug arise where the fields of the default invoice valuation formula got overridden. */

update booking_valuation set named_fee_formulas = (
    select named_fee_formulas from booking_valuation_revision where (id, revision) in (
        select id, max(revision) as revision from booking_valuation_revision
        where is_default and kooptian_id in (
            select id from kooptian where username like 'info@booknola%'
        ) and named_fee_formulas::text not like '%overrideValue%' group by id
    )
) where is_default and kooptian_id in (
    select id from kooptian where username like 'info@booknola%'
);

update booking_valuation_revision set named_fee_formulas = (
    select named_fee_formulas from booking_valuation_revision where (id, revision) in (
        select id, max(revision) as revision from booking_valuation_revision
        where is_default and kooptian_id in (
            select id from kooptian where username like 'info@booknola%'
        ) and named_fee_formulas::text not like '%overrideValue%' group by id
    )
) where is_default and kooptian_id in (
    select id from kooptian where username like 'info@booknola%'
);