alter table booking add column hostfully_lead_id uuid not null;
alter table booking add column hostfully_order_id uuid;
alter table booking_revision add column hostfully_lead_id uuid not null;
alter table booking_revision add column hostfully_order_id uuid;
alter table realty add column hostfully_id uuid not null;
alter table realty_revision add column hostfully_id uuid not null;
alter table client add column hostfully_id uuid not null;
alter table client_revision add column hostfully_id uuid not null;
