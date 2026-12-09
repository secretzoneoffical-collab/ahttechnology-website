-- AHT ERP schema snapshot. Requires the existing private.is_admin() helper and existing AHT customers/profiles tables.

begin;

create schema if not exists private;

create schema if not exists private;
create table private.aht_erp_sequences (
  document_type text not null,
  document_year integer not null,
  last_value bigint not null default 0,
  primary key(document_type,document_year)
);

create table public.erp_accounts (\n  id uuid default gen_random_uuid() not null,
  account_code text not null,
  account_name text not null,
  account_name_en text,
  account_type text not null,
  normal_balance text not null,
  parent_id uuid,
  is_control boolean default false not null,
  is_active boolean default true not null,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null\n);\nalter table public.erp_accounts enable row level security;

create table public.erp_product_categories (\n  id uuid default gen_random_uuid() not null,
  category_name text not null,
  parent_id uuid,
  is_active boolean default true not null,
  created_at timestamp with time zone default now() not null\n);\nalter table public.erp_product_categories enable row level security;

create table public.erp_suppliers (\n  id uuid default gen_random_uuid() not null,
  supplier_code text not null,
  supplier_name text not null,
  company_name text,
  tax_number text,
  email text,
  phone text,
  address text,
  opening_balance numeric(14,2) default 0 not null,
  notes text,
  is_active boolean default true not null,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null\n);\nalter table public.erp_suppliers enable row level security;

create table public.erp_warehouses (\n  id uuid default gen_random_uuid() not null,
  warehouse_code text not null,
  warehouse_name text not null,
  location text,
  manager_name text,
  is_active boolean default true not null,
  created_at timestamp with time zone default now() not null\n);\nalter table public.erp_warehouses enable row level security;

create table public.erp_products (\n  id uuid default gen_random_uuid() not null,
  product_code text not null,
  barcode text,
  product_name text not null,
  category_id uuid,
  product_type text default 'goods'::text not null,
  unit_name text default 'قطعة'::text not null,
  sale_price numeric(14,2) default 0 not null,
  cost_price numeric(14,2) default 0 not null,
  tax_rate numeric(5,2) default 14 not null,
  is_taxable boolean default true not null,
  reorder_level numeric(14,3) default 0 not null,
  is_active boolean default true not null,
  notes text,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null\n);\nalter table public.erp_products enable row level security;

create table public.erp_sales_invoices (\n  id uuid default gen_random_uuid() not null,
  invoice_code text not null,
  customer_id uuid not null,
  warehouse_id uuid not null,
  invoice_date date default CURRENT_DATE not null,
  due_date date,
  status text default 'draft'::text not null,
  subtotal numeric(14,2) default 0 not null,
  tax_total numeric(14,2) default 0 not null,
  total numeric(14,2) default 0 not null,
  cost_total numeric(14,2) default 0 not null,
  notes text,
  journal_entry_id uuid,
  created_by uuid not null,
  posted_at timestamp with time zone,
  created_at timestamp with time zone default now() not null\n);\nalter table public.erp_sales_invoices enable row level security;

create table public.erp_sales_quote_items (\n  id uuid default gen_random_uuid() not null,
  quote_id uuid not null,
  product_id uuid not null,
  description text not null,
  quantity numeric(14,3) not null,
  unit_price numeric(14,2) not null,
  tax_rate numeric(5,2) default 0 not null,
  line_total numeric(14,2) not null\n);\nalter table public.erp_sales_quote_items enable row level security;

create table public.erp_sales_quotes (\n  id uuid default gen_random_uuid() not null,
  quote_code text not null,
  customer_id uuid not null,
  quote_date date default CURRENT_DATE not null,
  valid_until date,
  status text default 'draft'::text not null,
  subtotal numeric(14,2) default 0 not null,
  tax_total numeric(14,2) default 0 not null,
  total numeric(14,2) default 0 not null,
  notes text,
  created_by uuid not null,
  created_at timestamp with time zone default now() not null\n);\nalter table public.erp_sales_quotes enable row level security;

create table public.erp_purchase_bills (\n  id uuid default gen_random_uuid() not null,
  bill_code text not null,
  supplier_id uuid not null,
  warehouse_id uuid not null,
  supplier_invoice_number text,
  bill_date date default CURRENT_DATE not null,
  due_date date,
  status text default 'draft'::text not null,
  subtotal numeric(14,2) default 0 not null,
  tax_total numeric(14,2) default 0 not null,
  total numeric(14,2) default 0 not null,
  notes text,
  journal_entry_id uuid,
  created_by uuid not null,
  posted_at timestamp with time zone,
  created_at timestamp with time zone default now() not null\n);\nalter table public.erp_purchase_bills enable row level security;

create table public.erp_purchase_order_items (\n  id uuid default gen_random_uuid() not null,
  order_id uuid not null,
  product_id uuid not null,
  description text not null,
  quantity numeric(14,3) not null,
  unit_cost numeric(14,2) not null,
  tax_rate numeric(5,2) default 0 not null,
  received_quantity numeric(14,3) default 0 not null\n);\nalter table public.erp_purchase_order_items enable row level security;

create table public.erp_purchase_orders (\n  id uuid default gen_random_uuid() not null,
  order_code text not null,
  supplier_id uuid not null,
  warehouse_id uuid not null,
  order_date date default CURRENT_DATE not null,
  expected_date date,
  status text default 'draft'::text not null,
  subtotal numeric(14,2) default 0 not null,
  tax_total numeric(14,2) default 0 not null,
  total numeric(14,2) default 0 not null,
  notes text,
  created_by uuid not null,
  created_at timestamp with time zone default now() not null\n);\nalter table public.erp_purchase_orders enable row level security;

create table public.erp_sales_invoice_items (\n  id uuid default gen_random_uuid() not null,
  invoice_id uuid not null,
  product_id uuid not null,
  description text not null,
  quantity numeric(14,3) not null,
  unit_price numeric(14,2) not null,
  cost_price numeric(14,2) default 0 not null,
  tax_rate numeric(5,2) default 0 not null,
  line_subtotal numeric(14,2) not null,
  line_tax numeric(14,2) not null,
  line_total numeric(14,2) not null\n);\nalter table public.erp_sales_invoice_items enable row level security;

create table public.erp_journal_entries (\n  id uuid default gen_random_uuid() not null,
  journal_code text not null,
  entry_date date default CURRENT_DATE not null,
  description text not null,
  source_type text,
  source_id uuid,
  status text default 'posted'::text not null,
  total_debit numeric(14,2) default 0 not null,
  total_credit numeric(14,2) default 0 not null,
  created_by uuid not null,
  posted_at timestamp with time zone,
  created_at timestamp with time zone default now() not null\n);\nalter table public.erp_journal_entries enable row level security;

create table public.erp_journal_lines (\n  id uuid default gen_random_uuid() not null,
  journal_entry_id uuid not null,
  account_id uuid not null,
  description text,
  debit numeric(14,2) default 0 not null,
  credit numeric(14,2) default 0 not null\n);\nalter table public.erp_journal_lines enable row level security;

create table public.erp_purchase_bill_items (\n  id uuid default gen_random_uuid() not null,
  bill_id uuid not null,
  product_id uuid not null,
  description text not null,
  quantity numeric(14,3) not null,
  unit_cost numeric(14,2) not null,
  tax_rate numeric(5,2) default 0 not null,
  line_subtotal numeric(14,2) not null,
  line_tax numeric(14,2) not null,
  line_total numeric(14,2) not null\n);\nalter table public.erp_purchase_bill_items enable row level security;

create table public.erp_stock_movements (\n  id uuid default gen_random_uuid() not null,
  product_id uuid not null,
  warehouse_id uuid not null,
  movement_type text not null,
  quantity_in numeric(14,3) default 0 not null,
  quantity_out numeric(14,3) default 0 not null,
  unit_cost numeric(14,2) default 0 not null,
  reference_type text not null,
  reference_id uuid not null,
  movement_date timestamp with time zone default now() not null,
  notes text,
  created_by uuid not null\n);\nalter table public.erp_stock_movements enable row level security;

create table public.erp_cash_transactions (\n  id uuid default gen_random_uuid() not null,
  transaction_code text not null,
  transaction_type text not null,
  customer_id uuid,
  supplier_id uuid,
  cash_account_id uuid not null,
  transaction_date date default CURRENT_DATE not null,
  amount numeric(14,2) not null,
  notes text,
  journal_entry_id uuid,
  created_by uuid not null,
  created_at timestamp with time zone default now() not null\n);\nalter table public.erp_cash_transactions enable row level security;

create table public.erp_stock_transfer_items (\n  id uuid default gen_random_uuid() not null,
  transfer_id uuid not null,
  product_id uuid not null,
  quantity numeric(14,3) not null,
  unit_cost numeric(14,2) default 0 not null\n);\nalter table public.erp_stock_transfer_items enable row level security;

create table public.erp_stock_transfers (\n  id uuid default gen_random_uuid() not null,
  transfer_code text not null,
  source_warehouse_id uuid not null,
  destination_warehouse_id uuid not null,
  transfer_date date default CURRENT_DATE not null,
  notes text,
  status text default 'posted'::text not null,
  created_by uuid not null,
  created_at timestamp with time zone default now() not null\n);\nalter table public.erp_stock_transfers enable row level security;

alter table public.erp_accounts add constraint erp_accounts_account_code_key UNIQUE (account_code);
alter table public.erp_accounts add constraint erp_accounts_account_name_check CHECK ((length(btrim(account_name)) > 0));
alter table public.erp_accounts add constraint erp_accounts_account_type_check CHECK ((account_type = ANY (ARRAY['asset'::text, 'liability'::text, 'equity'::text, 'revenue'::text, 'expense'::text])));
alter table public.erp_accounts add constraint erp_accounts_normal_balance_check CHECK ((normal_balance = ANY (ARRAY['debit'::text, 'credit'::text])));
alter table public.erp_accounts add constraint erp_accounts_parent_id_fkey FOREIGN KEY (parent_id) REFERENCES erp_accounts(id) ON DELETE RESTRICT;
alter table public.erp_accounts add constraint erp_accounts_pkey PRIMARY KEY (id);
alter table public.erp_product_categories add constraint erp_product_categories_category_name_check CHECK ((length(btrim(category_name)) > 0));
alter table public.erp_product_categories add constraint erp_product_categories_category_name_key UNIQUE (category_name);
alter table public.erp_product_categories add constraint erp_product_categories_parent_id_fkey FOREIGN KEY (parent_id) REFERENCES erp_product_categories(id) ON DELETE RESTRICT;
alter table public.erp_product_categories add constraint erp_product_categories_pkey PRIMARY KEY (id);
alter table public.erp_suppliers add constraint erp_suppliers_opening_balance_check CHECK ((opening_balance >= (0)::numeric));
alter table public.erp_suppliers add constraint erp_suppliers_pkey PRIMARY KEY (id);
alter table public.erp_suppliers add constraint erp_suppliers_supplier_code_key UNIQUE (supplier_code);
alter table public.erp_suppliers add constraint erp_suppliers_supplier_name_check CHECK ((length(btrim(supplier_name)) > 0));
alter table public.erp_warehouses add constraint erp_warehouses_pkey PRIMARY KEY (id);
alter table public.erp_warehouses add constraint erp_warehouses_warehouse_code_key UNIQUE (warehouse_code);
alter table public.erp_warehouses add constraint erp_warehouses_warehouse_name_check CHECK ((length(btrim(warehouse_name)) > 0));
alter table public.erp_products add constraint erp_products_barcode_key UNIQUE (barcode);
alter table public.erp_products add constraint erp_products_category_id_fkey FOREIGN KEY (category_id) REFERENCES erp_product_categories(id) ON DELETE SET NULL;
alter table public.erp_products add constraint erp_products_cost_price_check CHECK ((cost_price >= (0)::numeric));
alter table public.erp_products add constraint erp_products_pkey PRIMARY KEY (id);
alter table public.erp_products add constraint erp_products_product_code_key UNIQUE (product_code);
alter table public.erp_products add constraint erp_products_product_name_check CHECK ((length(btrim(product_name)) > 0));
alter table public.erp_products add constraint erp_products_product_type_check CHECK ((product_type = ANY (ARRAY['goods'::text, 'service'::text])));
alter table public.erp_products add constraint erp_products_reorder_level_check CHECK ((reorder_level >= (0)::numeric));
alter table public.erp_products add constraint erp_products_sale_price_check CHECK ((sale_price >= (0)::numeric));
alter table public.erp_products add constraint erp_products_tax_rate_check CHECK (((tax_rate >= (0)::numeric) AND (tax_rate <= (100)::numeric)));
alter table public.erp_sales_invoices add constraint erp_sales_invoices_check CHECK (((due_date IS NULL) OR (due_date >= invoice_date)));
alter table public.erp_sales_invoices add constraint erp_sales_invoices_created_by_fkey FOREIGN KEY (created_by) REFERENCES auth.users(id);
alter table public.erp_sales_invoices add constraint erp_sales_invoices_customer_id_fkey FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE RESTRICT;
alter table public.erp_sales_invoices add constraint erp_sales_invoices_invoice_code_key UNIQUE (invoice_code);
alter table public.erp_sales_invoices add constraint erp_sales_invoices_journal_entry_id_fkey FOREIGN KEY (journal_entry_id) REFERENCES erp_journal_entries(id) ON DELETE RESTRICT;
alter table public.erp_sales_invoices add constraint erp_sales_invoices_pkey PRIMARY KEY (id);
alter table public.erp_sales_invoices add constraint erp_sales_invoices_status_check CHECK ((status = ANY (ARRAY['draft'::text, 'posted'::text, 'void'::text])));
alter table public.erp_sales_invoices add constraint erp_sales_invoices_warehouse_id_fkey FOREIGN KEY (warehouse_id) REFERENCES erp_warehouses(id) ON DELETE RESTRICT;
alter table public.erp_sales_quote_items add constraint erp_sales_quote_items_line_total_check CHECK ((line_total >= (0)::numeric));
alter table public.erp_sales_quote_items add constraint erp_sales_quote_items_pkey PRIMARY KEY (id);
alter table public.erp_sales_quote_items add constraint erp_sales_quote_items_product_id_fkey FOREIGN KEY (product_id) REFERENCES erp_products(id) ON DELETE RESTRICT;
alter table public.erp_sales_quote_items add constraint erp_sales_quote_items_quantity_check CHECK ((quantity > (0)::numeric));
alter table public.erp_sales_quote_items add constraint erp_sales_quote_items_quote_id_fkey FOREIGN KEY (quote_id) REFERENCES erp_sales_quotes(id) ON DELETE CASCADE;
alter table public.erp_sales_quote_items add constraint erp_sales_quote_items_tax_rate_check CHECK (((tax_rate >= (0)::numeric) AND (tax_rate <= (100)::numeric)));
alter table public.erp_sales_quote_items add constraint erp_sales_quote_items_unit_price_check CHECK ((unit_price >= (0)::numeric));
alter table public.erp_sales_quotes add constraint erp_sales_quotes_check CHECK (((valid_until IS NULL) OR (valid_until >= quote_date)));
alter table public.erp_sales_quotes add constraint erp_sales_quotes_created_by_fkey FOREIGN KEY (created_by) REFERENCES auth.users(id);
alter table public.erp_sales_quotes add constraint erp_sales_quotes_customer_id_fkey FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE RESTRICT;
alter table public.erp_sales_quotes add constraint erp_sales_quotes_pkey PRIMARY KEY (id);
alter table public.erp_sales_quotes add constraint erp_sales_quotes_quote_code_key UNIQUE (quote_code);
alter table public.erp_sales_quotes add constraint erp_sales_quotes_status_check CHECK ((status = ANY (ARRAY['draft'::text, 'sent'::text, 'accepted'::text, 'rejected'::text, 'expired'::text, 'converted'::text])));
alter table public.erp_purchase_bills add constraint erp_purchase_bills_bill_code_key UNIQUE (bill_code);
alter table public.erp_purchase_bills add constraint erp_purchase_bills_check CHECK (((due_date IS NULL) OR (due_date >= bill_date)));
alter table public.erp_purchase_bills add constraint erp_purchase_bills_created_by_fkey FOREIGN KEY (created_by) REFERENCES auth.users(id);
alter table public.erp_purchase_bills add constraint erp_purchase_bills_journal_entry_id_fkey FOREIGN KEY (journal_entry_id) REFERENCES erp_journal_entries(id) ON DELETE RESTRICT;
alter table public.erp_purchase_bills add constraint erp_purchase_bills_pkey PRIMARY KEY (id);
alter table public.erp_purchase_bills add constraint erp_purchase_bills_status_check CHECK ((status = ANY (ARRAY['draft'::text, 'posted'::text, 'void'::text])));
alter table public.erp_purchase_bills add constraint erp_purchase_bills_supplier_id_fkey FOREIGN KEY (supplier_id) REFERENCES erp_suppliers(id) ON DELETE RESTRICT;
alter table public.erp_purchase_bills add constraint erp_purchase_bills_warehouse_id_fkey FOREIGN KEY (warehouse_id) REFERENCES erp_warehouses(id) ON DELETE RESTRICT;
alter table public.erp_purchase_order_items add constraint erp_purchase_order_items_check CHECK (((received_quantity >= (0)::numeric) AND (received_quantity <= quantity)));
alter table public.erp_purchase_order_items add constraint erp_purchase_order_items_order_id_fkey FOREIGN KEY (order_id) REFERENCES erp_purchase_orders(id) ON DELETE CASCADE;
alter table public.erp_purchase_order_items add constraint erp_purchase_order_items_pkey PRIMARY KEY (id);
alter table public.erp_purchase_order_items add constraint erp_purchase_order_items_product_id_fkey FOREIGN KEY (product_id) REFERENCES erp_products(id) ON DELETE RESTRICT;
alter table public.erp_purchase_order_items add constraint erp_purchase_order_items_quantity_check CHECK ((quantity > (0)::numeric));
alter table public.erp_purchase_order_items add constraint erp_purchase_order_items_tax_rate_check CHECK (((tax_rate >= (0)::numeric) AND (tax_rate <= (100)::numeric)));
alter table public.erp_purchase_order_items add constraint erp_purchase_order_items_unit_cost_check CHECK ((unit_cost >= (0)::numeric));
alter table public.erp_purchase_orders add constraint erp_purchase_orders_created_by_fkey FOREIGN KEY (created_by) REFERENCES auth.users(id);
alter table public.erp_purchase_orders add constraint erp_purchase_orders_order_code_key UNIQUE (order_code);
alter table public.erp_purchase_orders add constraint erp_purchase_orders_pkey PRIMARY KEY (id);
alter table public.erp_purchase_orders add constraint erp_purchase_orders_status_check CHECK ((status = ANY (ARRAY['draft'::text, 'sent'::text, 'partially_received'::text, 'received'::text, 'cancelled'::text])));
alter table public.erp_purchase_orders add constraint erp_purchase_orders_supplier_id_fkey FOREIGN KEY (supplier_id) REFERENCES erp_suppliers(id) ON DELETE RESTRICT;
alter table public.erp_purchase_orders add constraint erp_purchase_orders_warehouse_id_fkey FOREIGN KEY (warehouse_id) REFERENCES erp_warehouses(id) ON DELETE RESTRICT;
alter table public.erp_sales_invoice_items add constraint erp_sales_invoice_items_cost_price_check CHECK ((cost_price >= (0)::numeric));
alter table public.erp_sales_invoice_items add constraint erp_sales_invoice_items_invoice_id_fkey FOREIGN KEY (invoice_id) REFERENCES erp_sales_invoices(id) ON DELETE CASCADE;
alter table public.erp_sales_invoice_items add constraint erp_sales_invoice_items_pkey PRIMARY KEY (id);
alter table public.erp_sales_invoice_items add constraint erp_sales_invoice_items_product_id_fkey FOREIGN KEY (product_id) REFERENCES erp_products(id) ON DELETE RESTRICT;
alter table public.erp_sales_invoice_items add constraint erp_sales_invoice_items_quantity_check CHECK ((quantity > (0)::numeric));
alter table public.erp_sales_invoice_items add constraint erp_sales_invoice_items_tax_rate_check CHECK (((tax_rate >= (0)::numeric) AND (tax_rate <= (100)::numeric)));
alter table public.erp_sales_invoice_items add constraint erp_sales_invoice_items_unit_price_check CHECK ((unit_price >= (0)::numeric));
alter table public.erp_journal_entries add constraint erp_journal_entries_created_by_fkey FOREIGN KEY (created_by) REFERENCES auth.users(id);
alter table public.erp_journal_entries add constraint erp_journal_entries_description_check CHECK ((length(btrim(description)) > 0));
alter table public.erp_journal_entries add constraint erp_journal_entries_journal_code_key UNIQUE (journal_code);
alter table public.erp_journal_entries add constraint erp_journal_entries_pkey PRIMARY KEY (id);
alter table public.erp_journal_entries add constraint erp_journal_entries_status_check CHECK ((status = ANY (ARRAY['draft'::text, 'posted'::text, 'void'::text])));
alter table public.erp_journal_lines add constraint erp_journal_lines_account_id_fkey FOREIGN KEY (account_id) REFERENCES erp_accounts(id) ON DELETE RESTRICT;
alter table public.erp_journal_lines add constraint erp_journal_lines_check CHECK ((((debit > (0)::numeric) AND (credit = (0)::numeric)) OR ((credit > (0)::numeric) AND (debit = (0)::numeric))));
alter table public.erp_journal_lines add constraint erp_journal_lines_credit_check CHECK ((credit >= (0)::numeric));
alter table public.erp_journal_lines add constraint erp_journal_lines_debit_check CHECK ((debit >= (0)::numeric));
alter table public.erp_journal_lines add constraint erp_journal_lines_journal_entry_id_fkey FOREIGN KEY (journal_entry_id) REFERENCES erp_journal_entries(id) ON DELETE RESTRICT;
alter table public.erp_journal_lines add constraint erp_journal_lines_pkey PRIMARY KEY (id);
alter table public.erp_purchase_bill_items add constraint erp_purchase_bill_items_bill_id_fkey FOREIGN KEY (bill_id) REFERENCES erp_purchase_bills(id) ON DELETE CASCADE;
alter table public.erp_purchase_bill_items add constraint erp_purchase_bill_items_pkey PRIMARY KEY (id);
alter table public.erp_purchase_bill_items add constraint erp_purchase_bill_items_product_id_fkey FOREIGN KEY (product_id) REFERENCES erp_products(id) ON DELETE RESTRICT;
alter table public.erp_purchase_bill_items add constraint erp_purchase_bill_items_quantity_check CHECK ((quantity > (0)::numeric));
alter table public.erp_purchase_bill_items add constraint erp_purchase_bill_items_tax_rate_check CHECK (((tax_rate >= (0)::numeric) AND (tax_rate <= (100)::numeric)));
alter table public.erp_purchase_bill_items add constraint erp_purchase_bill_items_unit_cost_check CHECK ((unit_cost >= (0)::numeric));
alter table public.erp_stock_movements add constraint erp_stock_movements_check CHECK ((((quantity_in > (0)::numeric) AND (quantity_out = (0)::numeric)) OR ((quantity_out > (0)::numeric) AND (quantity_in = (0)::numeric))));
alter table public.erp_stock_movements add constraint erp_stock_movements_created_by_fkey FOREIGN KEY (created_by) REFERENCES auth.users(id);
alter table public.erp_stock_movements add constraint erp_stock_movements_movement_type_check CHECK ((movement_type = ANY (ARRAY['purchase_in'::text, 'sale_out'::text, 'adjustment_in'::text, 'adjustment_out'::text, 'transfer_in'::text, 'transfer_out'::text, 'return_in'::text, 'return_out'::text])));
alter table public.erp_stock_movements add constraint erp_stock_movements_pkey PRIMARY KEY (id);
alter table public.erp_stock_movements add constraint erp_stock_movements_product_id_fkey FOREIGN KEY (product_id) REFERENCES erp_products(id) ON DELETE RESTRICT;
alter table public.erp_stock_movements add constraint erp_stock_movements_quantity_in_check CHECK ((quantity_in >= (0)::numeric));
alter table public.erp_stock_movements add constraint erp_stock_movements_quantity_out_check CHECK ((quantity_out >= (0)::numeric));
alter table public.erp_stock_movements add constraint erp_stock_movements_reference_type_reference_id_product_id__key UNIQUE (reference_type, reference_id, product_id, warehouse_id, movement_type);
alter table public.erp_stock_movements add constraint erp_stock_movements_unit_cost_check CHECK ((unit_cost >= (0)::numeric));
alter table public.erp_stock_movements add constraint erp_stock_movements_warehouse_id_fkey FOREIGN KEY (warehouse_id) REFERENCES erp_warehouses(id) ON DELETE RESTRICT;
alter table public.erp_cash_transactions add constraint erp_cash_transactions_amount_check CHECK ((amount > (0)::numeric));
alter table public.erp_cash_transactions add constraint erp_cash_transactions_cash_account_id_fkey FOREIGN KEY (cash_account_id) REFERENCES erp_accounts(id) ON DELETE RESTRICT;
alter table public.erp_cash_transactions add constraint erp_cash_transactions_check CHECK ((((transaction_type = 'receipt'::text) AND (customer_id IS NOT NULL) AND (supplier_id IS NULL)) OR ((transaction_type = 'payment'::text) AND (supplier_id IS NOT NULL) AND (customer_id IS NULL))));
alter table public.erp_cash_transactions add constraint erp_cash_transactions_created_by_fkey FOREIGN KEY (created_by) REFERENCES auth.users(id);
alter table public.erp_cash_transactions add constraint erp_cash_transactions_customer_id_fkey FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE RESTRICT;
alter table public.erp_cash_transactions add constraint erp_cash_transactions_journal_entry_id_fkey FOREIGN KEY (journal_entry_id) REFERENCES erp_journal_entries(id) ON DELETE RESTRICT;
alter table public.erp_cash_transactions add constraint erp_cash_transactions_pkey PRIMARY KEY (id);
alter table public.erp_cash_transactions add constraint erp_cash_transactions_supplier_id_fkey FOREIGN KEY (supplier_id) REFERENCES erp_suppliers(id) ON DELETE RESTRICT;
alter table public.erp_cash_transactions add constraint erp_cash_transactions_transaction_code_key UNIQUE (transaction_code);
alter table public.erp_cash_transactions add constraint erp_cash_transactions_transaction_type_check CHECK ((transaction_type = ANY (ARRAY['receipt'::text, 'payment'::text])));
alter table public.erp_stock_transfer_items add constraint erp_stock_transfer_items_pkey PRIMARY KEY (id);
alter table public.erp_stock_transfer_items add constraint erp_stock_transfer_items_product_id_fkey FOREIGN KEY (product_id) REFERENCES erp_products(id) ON DELETE RESTRICT;
alter table public.erp_stock_transfer_items add constraint erp_stock_transfer_items_quantity_check CHECK ((quantity > (0)::numeric));
alter table public.erp_stock_transfer_items add constraint erp_stock_transfer_items_transfer_id_fkey FOREIGN KEY (transfer_id) REFERENCES erp_stock_transfers(id) ON DELETE CASCADE;
alter table public.erp_stock_transfer_items add constraint erp_stock_transfer_items_unit_cost_check CHECK ((unit_cost >= (0)::numeric));
alter table public.erp_stock_transfers add constraint erp_stock_transfers_check CHECK ((source_warehouse_id <> destination_warehouse_id));
alter table public.erp_stock_transfers add constraint erp_stock_transfers_created_by_fkey FOREIGN KEY (created_by) REFERENCES auth.users(id);
alter table public.erp_stock_transfers add constraint erp_stock_transfers_destination_warehouse_id_fkey FOREIGN KEY (destination_warehouse_id) REFERENCES erp_warehouses(id) ON DELETE RESTRICT;
alter table public.erp_stock_transfers add constraint erp_stock_transfers_pkey PRIMARY KEY (id);
alter table public.erp_stock_transfers add constraint erp_stock_transfers_source_warehouse_id_fkey FOREIGN KEY (source_warehouse_id) REFERENCES erp_warehouses(id) ON DELETE RESTRICT;
alter table public.erp_stock_transfers add constraint erp_stock_transfers_status_check CHECK ((status = ANY (ARRAY['posted'::text, 'void'::text])));
alter table public.erp_stock_transfers add constraint erp_stock_transfers_transfer_code_key UNIQUE (transfer_code);

create or replace view public.erp_customer_balances with (security_invoker=true) as  SELECT c.id AS customer_id,
    c.customer_code,
    c.full_name,
    c.company_name,
    COALESCE(s.total_sales, 0::numeric)::numeric(14,2) AS total_sales,
    COALESCE(r.total_receipts, 0::numeric)::numeric(14,2) AS total_receipts,
    (COALESCE(s.total_sales, 0::numeric) - COALESCE(r.total_receipts, 0::numeric))::numeric(14,2) AS outstanding_balance
   FROM customers c
     LEFT JOIN ( SELECT erp_sales_invoices.customer_id,
            sum(erp_sales_invoices.total) AS total_sales
           FROM erp_sales_invoices
          WHERE erp_sales_invoices.status = 'posted'::text
          GROUP BY erp_sales_invoices.customer_id) s ON s.customer_id = c.id
     LEFT JOIN ( SELECT erp_cash_transactions.customer_id,
            sum(erp_cash_transactions.amount) AS total_receipts
           FROM erp_cash_transactions
          WHERE erp_cash_transactions.transaction_type = 'receipt'::text
          GROUP BY erp_cash_transactions.customer_id) r ON r.customer_id = c.id;;

create or replace view public.erp_income_statement with (security_invoker=true) as  SELECT a.id AS account_id,
    a.account_code,
    a.account_name,
    a.account_type,
        CASE
            WHEN a.account_type = 'revenue'::text THEN COALESCE(sum(l.credit - l.debit) FILTER (WHERE j.id IS NOT NULL), 0::numeric)
            WHEN a.account_type = 'expense'::text THEN COALESCE(sum(l.debit - l.credit) FILTER (WHERE j.id IS NOT NULL), 0::numeric)
            ELSE 0::numeric
        END::numeric(14,2) AS amount
   FROM erp_accounts a
     LEFT JOIN erp_journal_lines l ON l.account_id = a.id
     LEFT JOIN erp_journal_entries j ON j.id = l.journal_entry_id AND j.status = 'posted'::text
  WHERE a.account_type = ANY (ARRAY['revenue'::text, 'expense'::text])
  GROUP BY a.id, a.account_code, a.account_name, a.account_type;;

create or replace view public.erp_stock_balances with (security_invoker=true) as  SELECT p.id AS product_id,
    p.product_code,
    p.product_name,
    p.unit_name,
    w.id AS warehouse_id,
    w.warehouse_code,
    w.warehouse_name,
    COALESCE(sum(m.quantity_in - m.quantity_out), 0::numeric)::numeric(14,3) AS quantity_on_hand
   FROM erp_products p
     CROSS JOIN erp_warehouses w
     LEFT JOIN erp_stock_movements m ON m.product_id = p.id AND m.warehouse_id = w.id
  WHERE p.product_type = 'goods'::text
  GROUP BY p.id, p.product_code, p.product_name, p.unit_name, w.id, w.warehouse_code, w.warehouse_name;;

create or replace view public.erp_supplier_balances with (security_invoker=true) as  SELECT s.id AS supplier_id,
    s.supplier_code,
    s.supplier_name,
    COALESCE(b.total_bills, 0::numeric)::numeric(14,2) AS total_bills,
    COALESCE(p.total_payments, 0::numeric)::numeric(14,2) AS total_payments,
    (COALESCE(b.total_bills, 0::numeric) - COALESCE(p.total_payments, 0::numeric))::numeric(14,2) AS outstanding_balance
   FROM erp_suppliers s
     LEFT JOIN ( SELECT erp_purchase_bills.supplier_id,
            sum(erp_purchase_bills.total) AS total_bills
           FROM erp_purchase_bills
          WHERE erp_purchase_bills.status = 'posted'::text
          GROUP BY erp_purchase_bills.supplier_id) b ON b.supplier_id = s.id
     LEFT JOIN ( SELECT erp_cash_transactions.supplier_id,
            sum(erp_cash_transactions.amount) AS total_payments
           FROM erp_cash_transactions
          WHERE erp_cash_transactions.transaction_type = 'payment'::text
          GROUP BY erp_cash_transactions.supplier_id) p ON p.supplier_id = s.id;;

create or replace view public.erp_trial_balance with (security_invoker=true) as  SELECT a.id AS account_id,
    a.account_code,
    a.account_name,
    a.account_type,
    COALESCE(sum(l.debit) FILTER (WHERE j.id IS NOT NULL), 0::numeric)::numeric(14,2) AS total_debit,
    COALESCE(sum(l.credit) FILTER (WHERE j.id IS NOT NULL), 0::numeric)::numeric(14,2) AS total_credit,
    (COALESCE(sum(l.debit) FILTER (WHERE j.id IS NOT NULL), 0::numeric) - COALESCE(sum(l.credit) FILTER (WHERE j.id IS NOT NULL), 0::numeric))::numeric(14,2) AS net_debit_balance
   FROM erp_accounts a
     LEFT JOIN erp_journal_lines l ON l.account_id = a.id
     LEFT JOIN erp_journal_entries j ON j.id = l.journal_entry_id AND j.status = 'posted'::text
  GROUP BY a.id, a.account_code, a.account_name, a.account_type;;

create or replace view public.erp_vat_summary with (security_invoker=true) as  SELECT COALESCE(sum(
        CASE
            WHEN a.account_code = '2201'::text THEN l.credit - l.debit
            ELSE 0::numeric
        END), 0::numeric)::numeric(14,2) AS output_vat,
    COALESCE(sum(
        CASE
            WHEN a.account_code = '2202'::text THEN l.debit - l.credit
            ELSE 0::numeric
        END), 0::numeric)::numeric(14,2) AS input_vat,
    (COALESCE(sum(
        CASE
            WHEN a.account_code = '2201'::text THEN l.credit - l.debit
            ELSE 0::numeric
        END), 0::numeric) - COALESCE(sum(
        CASE
            WHEN a.account_code = '2202'::text THEN l.debit - l.credit
            ELSE 0::numeric
        END), 0::numeric))::numeric(14,2) AS net_vat
   FROM erp_journal_lines l
     JOIN erp_accounts a ON a.id = l.account_id
     JOIN erp_journal_entries j ON j.id = l.journal_entry_id AND j.status = 'posted'::text
  WHERE a.account_code = ANY (ARRAY['2201'::text, '2202'::text]);;

CREATE INDEX erp_cash_transactions_customer_date_idx ON public.erp_cash_transactions USING btree (customer_id, transaction_date DESC);
CREATE INDEX erp_cash_transactions_supplier_date_idx ON public.erp_cash_transactions USING btree (supplier_id, transaction_date DESC);
CREATE INDEX erp_journal_date_idx ON public.erp_journal_entries USING btree (entry_date DESC);
CREATE INDEX erp_journal_lines_account_idx ON public.erp_journal_lines USING btree (account_id, journal_entry_id);
CREATE INDEX erp_products_category_idx ON public.erp_products USING btree (category_id);
CREATE INDEX erp_purchase_supplier_date_idx ON public.erp_purchase_bills USING btree (supplier_id, bill_date DESC);
CREATE INDEX erp_sales_customer_date_idx ON public.erp_sales_invoices USING btree (customer_id, invoice_date DESC);
CREATE INDEX erp_stock_product_warehouse_idx ON public.erp_stock_movements USING btree (product_id, warehouse_id, movement_date DESC);
CREATE INDEX erp_stock_reference_idx ON public.erp_stock_movements USING btree (reference_type, reference_id);
CREATE INDEX erp_stock_transfer_items_product_idx ON public.erp_stock_transfer_items USING btree (product_id, transfer_id);
CREATE INDEX erp_stock_transfers_date_idx ON public.erp_stock_transfers USING btree (transfer_date DESC);

create policy erp_admin_all on public.erp_accounts as permissive for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy erp_admin_all on public.erp_cash_transactions as permissive for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy erp_admin_all on public.erp_journal_entries as permissive for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy erp_admin_all on public.erp_journal_lines as permissive for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy erp_admin_all on public.erp_product_categories as permissive for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy erp_admin_all on public.erp_products as permissive for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy erp_admin_all on public.erp_purchase_bill_items as permissive for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy erp_admin_all on public.erp_purchase_bills as permissive for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy erp_admin_all on public.erp_purchase_order_items as permissive for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy erp_admin_all on public.erp_purchase_orders as permissive for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy erp_admin_all on public.erp_sales_invoice_items as permissive for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy erp_admin_all on public.erp_sales_invoices as permissive for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy erp_admin_all on public.erp_sales_quote_items as permissive for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy erp_admin_all on public.erp_sales_quotes as permissive for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy erp_admin_all on public.erp_stock_movements as permissive for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy erp_admin_all on public.erp_stock_transfer_items as permissive for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy erp_admin_all on public.erp_stock_transfers as permissive for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy erp_admin_all on public.erp_suppliers as permissive for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy erp_admin_all on public.erp_warehouses as permissive for all to authenticated using (private.is_admin()) with check (private.is_admin());

insert into public.erp_accounts(account_code,account_name,account_name_en,account_type,normal_balance,is_control) values ('1101','الصندوق','Cash','asset','debit','true'),
('1102','البنوك','Banks','asset','debit','true'),
('1103','العملاء - مدينون','Accounts Receivable','asset','debit','true'),
('1201','المخزون','Inventory','asset','debit','true'),
('2101','الموردون - دائنون','Accounts Payable','liability','credit','true'),
('2201','ضريبة القيمة المضافة - مخرجات','Output VAT','liability','credit','true'),
('2202','ضريبة القيمة المضافة - مدخلات','Input VAT','asset','debit','true'),
('3101','رأس المال','Capital','equity','credit','false'),
('4101','إيرادات المبيعات','Sales Revenue','revenue','credit','false'),
('5101','تكلفة البضاعة المباعة','Cost of Goods Sold','expense','debit','false'),
('6101','مصروفات تشغيلية','Operating Expenses','expense','debit','false') on conflict(account_code) do nothing;