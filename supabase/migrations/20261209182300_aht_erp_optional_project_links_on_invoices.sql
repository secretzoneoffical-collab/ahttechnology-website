alter table public.erp_sales_invoices add column if not exists project_id uuid null references public.projects(id) on delete set null;
alter table public.erp_purchase_bills add column if not exists project_id uuid null references public.projects(id) on delete set null;
create index if not exists erp_sales_invoices_project_id_idx on public.erp_sales_invoices(project_id);
create index if not exists erp_purchase_bills_project_id_idx on public.erp_purchase_bills(project_id);
create or replace function public.erp_validate_invoice_project()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.project_id is not null and not exists (
    select 1 from public.projects p where p.id = new.project_id and p.customer_id = new.customer_id
  ) then raise exception 'The selected project does not belong to this invoice customer'; end if;
  return new;
end $$;
drop trigger if exists erp_sales_invoice_project_check on public.erp_sales_invoices;
create trigger erp_sales_invoice_project_check before insert or update of project_id, customer_id on public.erp_sales_invoices for each row execute function public.erp_validate_invoice_project();
