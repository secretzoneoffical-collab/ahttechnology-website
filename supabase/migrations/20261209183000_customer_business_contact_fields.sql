-- Add optional business contact fields used by the admin customer form.
alter table public.customers
  add column if not exists tax_number text,
  add column if not exists address text;

comment on column public.customers.tax_number is 'Optional customer tax registration number.';
comment on column public.customers.address is 'Optional customer mailing or business address.';
