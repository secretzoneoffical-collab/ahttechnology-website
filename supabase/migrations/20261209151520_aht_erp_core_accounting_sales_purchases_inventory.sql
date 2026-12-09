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

CREATE OR REPLACE FUNCTION private.next_aht_erp_code(p_type text)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_year integer:=extract(year from now())::integer; v_number bigint; v_prefix text;
begin
 v_prefix:=case p_type when 'account' then 'ACC' when 'supplier' then 'SUP' when 'product' then 'ITM' when 'warehouse' then 'WH'
 when 'quote' then 'QUO' when 'sale' then 'SAL' when 'purchase_order' then 'PO' when 'purchase' then 'PUR'
 when 'journal' then 'JRN' when 'receipt' then 'RCV' when 'payment' then 'PAY' when 'transfer' then 'TRF' else null end;
 if v_prefix is null then raise exception 'Unsupported ERP code type'; end if;
 insert into private.aht_erp_sequences(document_type,document_year,last_value) values(p_type,v_year,1)
 on conflict(document_type,document_year) do update set last_value=private.aht_erp_sequences.last_value+1 returning last_value into v_number;
 return 'AHT-'||v_prefix||'-'||v_year::text||'-'||lpad(v_number::text,5,'0');
end $function$
;

CREATE OR REPLACE FUNCTION private.assign_aht_erp_code()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  new := jsonb_populate_record(new, jsonb_build_object(tg_argv[0], private.next_aht_erp_code(tg_argv[1])));
  return new;
end;
$function$
;

CREATE OR REPLACE FUNCTION private.assign_cash_transaction_code()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
 new:=jsonb_populate_record(new,jsonb_build_object('transaction_code',private.next_aht_erp_code(case when new.transaction_type='receipt' then 'receipt' else 'payment' end)));
 return new;
end $function$
;

CREATE OR REPLACE FUNCTION public.erp_post_sales_invoice(p_customer_id uuid, p_warehouse_id uuid, p_invoice_date date, p_due_date date, p_notes text, p_items jsonb)
 RETURNS TABLE(invoice_id uuid, invoice_code text, journal_code text, invoice_total numeric)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 v_user uuid:=auth.uid(); v_invoice_id uuid; v_invoice_code text; v_journal_id uuid; v_journal_code text; v_item jsonb; v_product public.erp_products%rowtype;
 v_qty numeric(14,3); v_price numeric(14,2); v_tax_rate numeric(5,2); v_subtotal numeric(14,2):=0; v_tax numeric(14,2):=0; v_cost numeric(14,2):=0;
 v_available numeric(14,3); v_line_subtotal numeric(14,2); v_line_tax numeric(14,2); v_line_cost numeric(14,2); v_total numeric(14,2);
 v_ar uuid; v_revenue uuid; v_vat uuid; v_inventory uuid; v_cogs uuid; v_line_id uuid;
begin
 if v_user is null or not private.is_admin() then raise exception 'Administrator access required'; end if;
 if jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)=0 then raise exception 'At least one invoice item is required'; end if;
 if not exists(select 1 from public.customers where id=p_customer_id) then raise exception 'Customer not found'; end if;
 if not exists(select 1 from public.erp_warehouses where id=p_warehouse_id and is_active) then raise exception 'Active warehouse not found'; end if;
 insert into public.erp_sales_invoices as si(customer_id,warehouse_id,invoice_date,due_date,notes,created_by)
 values(p_customer_id,p_warehouse_id,coalesce(p_invoice_date,current_date),p_due_date,nullif(btrim(p_notes),''),v_user)
 returning si.id,si.invoice_code into v_invoice_id,v_invoice_code;
 for v_item in select value from jsonb_array_elements(p_items) loop
  select * into v_product from public.erp_products where id=(v_item->>'product_id')::uuid and is_active for update;
  if not found then raise exception 'Product not found or inactive'; end if;
  v_qty:=(v_item->>'quantity')::numeric; if v_qty<=0 then raise exception 'Quantity must be greater than zero'; end if;
  v_price:=coalesce(nullif(v_item->>'unit_price','')::numeric,v_product.sale_price);
  v_tax_rate:=case when v_product.is_taxable then v_product.tax_rate else 0 end;
  if v_product.product_type='goods' then
   v_available:=coalesce((select sum(quantity_in-quantity_out) from public.erp_stock_movements where product_id=v_product.id and warehouse_id=p_warehouse_id),0);
   if v_available<v_qty then raise exception 'Insufficient stock for product % (available %, requested %)',v_product.product_name,v_available,v_qty; end if;
   v_line_cost:=round(v_qty*v_product.cost_price,2);
  else
   v_line_cost:=0;
  end if;
  v_line_subtotal:=round(v_qty*v_price,2); v_line_tax:=round(v_line_subtotal*v_tax_rate/100,2);
  insert into public.erp_sales_invoice_items(invoice_id,product_id,description,quantity,unit_price,cost_price,tax_rate,line_subtotal,line_tax,line_total)
  values(v_invoice_id,v_product.id,v_product.product_name,v_qty,v_price,case when v_product.product_type='goods' then v_product.cost_price else 0 end,v_tax_rate,v_line_subtotal,v_line_tax,v_line_subtotal+v_line_tax)
  returning id into v_line_id;
  if v_product.product_type='goods' then
   insert into public.erp_stock_movements(product_id,warehouse_id,movement_type,quantity_out,unit_cost,reference_type,reference_id,created_by,notes)
   values(v_product.id,p_warehouse_id,'sale_out',v_qty,v_product.cost_price,'sales_invoice_line',v_line_id,v_user,v_invoice_code);
  end if;
  v_subtotal:=v_subtotal+v_line_subtotal; v_tax:=v_tax+v_line_tax; v_cost:=v_cost+v_line_cost;
 end loop;
 v_total:=v_subtotal+v_tax;
 select id into v_ar from public.erp_accounts where account_code='1103';
 select id into v_revenue from public.erp_accounts where account_code='4101';
 select id into v_vat from public.erp_accounts where account_code='2201';
 select id into v_inventory from public.erp_accounts where account_code='1201';
 select id into v_cogs from public.erp_accounts where account_code='5101';
 if v_ar is null or v_revenue is null or v_vat is null or v_inventory is null or v_cogs is null then raise exception 'Default chart of accounts is incomplete'; end if;
 insert into public.erp_journal_entries as je(entry_date,description,source_type,source_id,status,total_debit,total_credit,created_by,posted_at)
 values(coalesce(p_invoice_date,current_date),'Sales invoice '||v_invoice_code,'sales_invoice',v_invoice_id,'posted',v_total+v_cost,v_total+v_cost,v_user,now())
 returning je.id,je.journal_code into v_journal_id,v_journal_code;
 insert into public.erp_journal_lines(journal_entry_id,account_id,description,debit,credit) values
 (v_journal_id,v_ar,'Customer receivable',v_total,0),(v_journal_id,v_revenue,'Sales revenue',0,v_subtotal);
 if v_tax>0 then insert into public.erp_journal_lines(journal_entry_id,account_id,description,debit,credit) values(v_journal_id,v_vat,'Output VAT',0,v_tax); end if;
 if v_cost>0 then insert into public.erp_journal_lines(journal_entry_id,account_id,description,debit,credit) values
 (v_journal_id,v_cogs,'Cost of goods sold',v_cost,0),(v_journal_id,v_inventory,'Inventory reduction',0,v_cost); end if;
 update public.erp_sales_invoices set status='posted',subtotal=v_subtotal,tax_total=v_tax,total=v_total,cost_total=v_cost,journal_entry_id=v_journal_id,posted_at=now() where id=v_invoice_id;
 return query select v_invoice_id,v_invoice_code,v_journal_code,v_total;
end $function$
;

CREATE OR REPLACE FUNCTION public.erp_post_purchase_bill(p_supplier_id uuid, p_warehouse_id uuid, p_supplier_invoice_number text, p_bill_date date, p_due_date date, p_notes text, p_items jsonb)
 RETURNS TABLE(bill_id uuid, bill_code text, journal_code text, bill_total numeric)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 v_user uuid:=auth.uid(); v_bill_id uuid; v_bill_code text; v_journal_id uuid; v_journal_code text; v_item jsonb; v_product public.erp_products%rowtype;
 v_qty numeric(14,3); v_cost numeric(14,2); v_tax_rate numeric(5,2); v_subtotal numeric(14,2):=0; v_tax numeric(14,2):=0;
 v_line_subtotal numeric(14,2); v_line_tax numeric(14,2); v_total numeric(14,2); v_inventory uuid; v_input_vat uuid; v_ap uuid; v_line_id uuid;
begin
 if v_user is null or not private.is_admin() then raise exception 'Administrator access required'; end if;
 if jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)=0 then raise exception 'At least one purchase item is required'; end if;
 if not exists(select 1 from public.erp_suppliers where id=p_supplier_id and is_active) then raise exception 'Active supplier not found'; end if;
 if not exists(select 1 from public.erp_warehouses where id=p_warehouse_id and is_active) then raise exception 'Active warehouse not found'; end if;
 insert into public.erp_purchase_bills as pb(supplier_id,warehouse_id,supplier_invoice_number,bill_date,due_date,notes,created_by)
 values(p_supplier_id,p_warehouse_id,nullif(btrim(p_supplier_invoice_number),''),coalesce(p_bill_date,current_date),p_due_date,nullif(btrim(p_notes),''),v_user)
 returning pb.id,pb.bill_code into v_bill_id,v_bill_code;
 for v_item in select value from jsonb_array_elements(p_items) loop
  select * into v_product from public.erp_products where id=(v_item->>'product_id')::uuid and is_active and product_type='goods' for update;
  if not found then raise exception 'Product not found or not a stock item'; end if;
  v_qty:=(v_item->>'quantity')::numeric; if v_qty<=0 then raise exception 'Quantity must be greater than zero'; end if;
  v_cost:=coalesce(nullif(v_item->>'unit_cost','')::numeric,v_product.cost_price); v_tax_rate:=case when v_product.is_taxable then v_product.tax_rate else 0 end;
  v_line_subtotal:=round(v_qty*v_cost,2); v_line_tax:=round(v_line_subtotal*v_tax_rate/100,2);
  insert into public.erp_purchase_bill_items(bill_id,product_id,description,quantity,unit_cost,tax_rate,line_subtotal,line_tax,line_total)
  values(v_bill_id,v_product.id,v_product.product_name,v_qty,v_cost,v_tax_rate,v_line_subtotal,v_line_tax,v_line_subtotal+v_line_tax) returning id into v_line_id;
  insert into public.erp_stock_movements(product_id,warehouse_id,movement_type,quantity_in,unit_cost,reference_type,reference_id,created_by,notes)
  values(v_product.id,p_warehouse_id,'purchase_in',v_qty,v_cost,'purchase_bill_line',v_line_id,v_user,v_bill_code);
  update public.erp_products set cost_price=v_cost,updated_at=now() where id=v_product.id;
  v_subtotal:=v_subtotal+v_line_subtotal; v_tax:=v_tax+v_line_tax;
 end loop;
 v_total:=v_subtotal+v_tax;
 select id into v_inventory from public.erp_accounts where account_code='1201';
 select id into v_input_vat from public.erp_accounts where account_code='2202';
 select id into v_ap from public.erp_accounts where account_code='2101';
 if v_inventory is null or v_input_vat is null or v_ap is null then raise exception 'Default chart of accounts is incomplete'; end if;
 insert into public.erp_journal_entries as je(entry_date,description,source_type,source_id,status,total_debit,total_credit,created_by,posted_at)
 values(coalesce(p_bill_date,current_date),'Purchase bill '||v_bill_code,'purchase_bill',v_bill_id,'posted',v_total,v_total,v_user,now())
 returning je.id,je.journal_code into v_journal_id,v_journal_code;
 insert into public.erp_journal_lines(journal_entry_id,account_id,description,debit,credit) values
 (v_journal_id,v_inventory,'Inventory purchase',v_subtotal,0),(v_journal_id,v_ap,'Supplier payable',0,v_total);
 if v_tax>0 then insert into public.erp_journal_lines(journal_entry_id,account_id,description,debit,credit) values(v_journal_id,v_input_vat,'Input VAT',v_tax,0); end if;
 update public.erp_purchase_bills set status='posted',subtotal=v_subtotal,tax_total=v_tax,total=v_total,journal_entry_id=v_journal_id,posted_at=now() where id=v_bill_id;
 return query select v_bill_id,v_bill_code,v_journal_code,v_total;
end $function$
;

CREATE OR REPLACE FUNCTION public.erp_create_sales_quote(p_customer_id uuid, p_quote_date date, p_valid_until date, p_notes text, p_items jsonb)
 RETURNS TABLE(quote_id uuid, quote_code text, quote_total numeric)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_user uuid:=auth.uid(); v_id uuid; v_code text; v_item jsonb; v_product public.erp_products%rowtype; v_qty numeric(14,3); v_price numeric(14,2); v_tax_rate numeric(5,2); v_sub numeric(14,2); v_tax numeric(14,2); v_subtotal numeric(14,2):=0; v_tax_total numeric(14,2):=0;
begin
  if v_user is null or not private.is_admin() then raise exception 'Administrator access required'; end if;
  if not exists(select 1 from public.customers where id=p_customer_id) then raise exception 'Customer not found'; end if;
  if jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)=0 then raise exception 'At least one quote item is required'; end if;
  insert into public.erp_sales_quotes as sq(customer_id,quote_date,valid_until,notes,created_by) values(p_customer_id,coalesce(p_quote_date,current_date),p_valid_until,nullif(btrim(p_notes),''),v_user) returning sq.id,sq.quote_code into v_id,v_code;
  for v_item in select value from jsonb_array_elements(p_items) loop
    select * into v_product from public.erp_products where id=(v_item->>'product_id')::uuid and is_active;
    if not found then raise exception 'Product not found'; end if;
    v_qty:=(v_item->>'quantity')::numeric; v_price:=coalesce(nullif(v_item->>'unit_price','')::numeric,v_product.sale_price);
    if v_qty<=0 or v_price<0 then raise exception 'Invalid quote quantity or price'; end if;
    v_tax_rate:=case when v_product.is_taxable then v_product.tax_rate else 0 end; v_sub:=round(v_qty*v_price,2); v_tax:=round(v_sub*v_tax_rate/100,2);
    insert into public.erp_sales_quote_items(quote_id,product_id,description,quantity,unit_price,tax_rate,line_total) values(v_id,v_product.id,v_product.product_name,v_qty,v_price,v_tax_rate,v_sub+v_tax);
    v_subtotal:=v_subtotal+v_sub; v_tax_total:=v_tax_total+v_tax;
  end loop;
  update public.erp_sales_quotes set subtotal=v_subtotal,tax_total=v_tax_total,total=v_subtotal+v_tax_total where id=v_id;
  return query select v_id,v_code,v_subtotal+v_tax_total;
end $function$
;

CREATE OR REPLACE FUNCTION public.erp_create_purchase_order(p_supplier_id uuid, p_warehouse_id uuid, p_order_date date, p_expected_date date, p_notes text, p_items jsonb)
 RETURNS TABLE(order_id uuid, order_code text, order_total numeric)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_user uuid:=auth.uid(); v_id uuid; v_code text; v_item jsonb; v_product public.erp_products%rowtype; v_qty numeric(14,3); v_cost numeric(14,2); v_tax_rate numeric(5,2); v_sub numeric(14,2); v_tax numeric(14,2); v_subtotal numeric(14,2):=0; v_tax_total numeric(14,2):=0;
begin
  if v_user is null or not private.is_admin() then raise exception 'Administrator access required'; end if;
  if not exists(select 1 from public.erp_suppliers where id=p_supplier_id and is_active) then raise exception 'Supplier not found'; end if;
  if not exists(select 1 from public.erp_warehouses where id=p_warehouse_id and is_active) then raise exception 'Warehouse not found'; end if;
  if jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)=0 then raise exception 'At least one order item is required'; end if;
  insert into public.erp_purchase_orders as po(supplier_id,warehouse_id,order_date,expected_date,notes,created_by) values(p_supplier_id,p_warehouse_id,coalesce(p_order_date,current_date),p_expected_date,nullif(btrim(p_notes),''),v_user) returning po.id,po.order_code into v_id,v_code;
  for v_item in select value from jsonb_array_elements(p_items) loop
    select * into v_product from public.erp_products where id=(v_item->>'product_id')::uuid and is_active and product_type='goods';
    if not found then raise exception 'Product not found or not a stock item'; end if;
    v_qty:=(v_item->>'quantity')::numeric; v_cost:=coalesce(nullif(v_item->>'unit_cost','')::numeric,v_product.cost_price);
    if v_qty<=0 or v_cost<0 then raise exception 'Invalid order quantity or cost'; end if;
    v_tax_rate:=case when v_product.is_taxable then v_product.tax_rate else 0 end; v_sub:=round(v_qty*v_cost,2); v_tax:=round(v_sub*v_tax_rate/100,2);
    insert into public.erp_purchase_order_items(order_id,product_id,description,quantity,unit_cost,tax_rate) values(v_id,v_product.id,v_product.product_name,v_qty,v_cost,v_tax_rate);
    v_subtotal:=v_subtotal+v_sub; v_tax_total:=v_tax_total+v_tax;
  end loop;
  update public.erp_purchase_orders set subtotal=v_subtotal,tax_total=v_tax_total,total=v_subtotal+v_tax_total where id=v_id;
  return query select v_id,v_code,v_subtotal+v_tax_total;
end $function$
;

CREATE OR REPLACE FUNCTION public.erp_create_manual_journal(p_entry_date date, p_description text, p_lines jsonb)
 RETURNS TABLE(journal_id uuid, journal_code text)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_user uuid:=auth.uid(); v_id uuid; v_code text; v_line jsonb; v_account uuid; v_debit numeric(14,2):=0; v_credit numeric(14,2):=0; v_d numeric(14,2); v_c numeric(14,2);
begin
  if v_user is null or not private.is_admin() then raise exception 'Administrator access required'; end if;
  if length(btrim(coalesce(p_description,'')))<3 then raise exception 'Journal description is required'; end if;
  if jsonb_typeof(p_lines)<>'array' or jsonb_array_length(p_lines)<2 or jsonb_array_length(p_lines)>100 then raise exception 'Journal needs between 2 and 100 lines'; end if;
  for v_line in select value from jsonb_array_elements(p_lines) loop
    v_account:=(v_line->>'account_id')::uuid; v_d:=coalesce((v_line->>'debit')::numeric,0); v_c:=coalesce((v_line->>'credit')::numeric,0);
    if not exists(select 1 from public.erp_accounts where id=v_account and is_active) then raise exception 'Invalid or inactive account'; end if;
    if v_d<0 or v_c<0 or ((v_d>0)=(v_c>0)) then raise exception 'Each journal line must contain either debit or credit'; end if;
    v_debit:=v_debit+v_d; v_credit:=v_credit+v_c;
  end loop;
  if v_debit<=0 or round(v_debit,2)<>round(v_credit,2) then raise exception 'Journal is not balanced'; end if;
  insert into public.erp_journal_entries as je(entry_date,description,status,total_debit,total_credit,created_by,posted_at) values(coalesce(p_entry_date,current_date),btrim(p_description),'posted',v_debit,v_credit,v_user,now()) returning je.id,je.journal_code into v_id,v_code;
  for v_line in select value from jsonb_array_elements(p_lines) loop
    insert into public.erp_journal_lines(journal_entry_id,account_id,description,debit,credit) values(v_id,(v_line->>'account_id')::uuid,nullif(btrim(v_line->>'description'),''),coalesce((v_line->>'debit')::numeric,0),coalesce((v_line->>'credit')::numeric,0));
  end loop;
  return query select v_id,v_code;
end $function$
;

CREATE OR REPLACE FUNCTION public.erp_post_cash_transaction(p_type text, p_party_id uuid, p_cash_account_id uuid, p_date date, p_amount numeric, p_notes text)
 RETURNS TABLE(transaction_id uuid, transaction_code text, journal_code text)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_user uuid:=auth.uid(); v_id uuid; v_code text; v_journal_id uuid; v_journal_code text; v_control uuid; v_cash uuid; v_outstanding numeric(14,2);
begin
 if v_user is null or not private.is_admin() then raise exception 'Administrator access required'; end if;
 if p_amount is null or p_amount<=0 then raise exception 'Amount must be greater than zero'; end if;
 select id into v_cash from public.erp_accounts where id=p_cash_account_id and account_code in ('1101','1102') and is_active;
 if v_cash is null then raise exception 'Select an active cash or bank account'; end if;
 if p_type='receipt' then
  if not exists(select 1 from public.customers where id=p_party_id) then raise exception 'Customer not found'; end if;
  select id into v_control from public.erp_accounts where account_code='1103';
  select coalesce(sum(total),0)-coalesce((select sum(amount) from public.erp_cash_transactions where customer_id=p_party_id and transaction_type='receipt'),0)
   into v_outstanding from public.erp_sales_invoices where customer_id=p_party_id and status='posted';
  if p_amount>v_outstanding then raise exception 'Receipt exceeds customer outstanding balance (%).',v_outstanding; end if;
  insert into public.erp_cash_transactions as ct(transaction_type,customer_id,cash_account_id,transaction_date,amount,notes,created_by)
  values('receipt',p_party_id,v_cash,coalesce(p_date,current_date),p_amount,nullif(btrim(p_notes),''),v_user)
  returning ct.id,ct.transaction_code into v_id,v_code;
 elsif p_type='payment' then
  if not exists(select 1 from public.erp_suppliers where id=p_party_id) then raise exception 'Supplier not found'; end if;
  select id into v_control from public.erp_accounts where account_code='2101';
  select coalesce(sum(total),0)-coalesce((select sum(amount) from public.erp_cash_transactions where supplier_id=p_party_id and transaction_type='payment'),0)
   into v_outstanding from public.erp_purchase_bills where supplier_id=p_party_id and status='posted';
  if p_amount>v_outstanding then raise exception 'Payment exceeds supplier outstanding balance (%).',v_outstanding; end if;
  insert into public.erp_cash_transactions as ct(transaction_type,supplier_id,cash_account_id,transaction_date,amount,notes,created_by)
  values('payment',p_party_id,v_cash,coalesce(p_date,current_date),p_amount,nullif(btrim(p_notes),''),v_user)
  returning ct.id,ct.transaction_code into v_id,v_code;
 else raise exception 'Transaction type must be receipt or payment'; end if;
 if v_control is null then raise exception 'Control account is missing'; end if;
 insert into public.erp_journal_entries as je(entry_date,description,source_type,source_id,status,total_debit,total_credit,created_by,posted_at)
 values(coalesce(p_date,current_date),case when p_type='receipt' then 'Customer receipt ' else 'Supplier payment ' end||v_code,'cash_transaction',v_id,'posted',p_amount,p_amount,v_user,now())
 returning je.id,je.journal_code into v_journal_id,v_journal_code;
 if p_type='receipt' then
  insert into public.erp_journal_lines(journal_entry_id,account_id,description,debit,credit) values
   (v_journal_id,v_cash,'Cash received',p_amount,0),(v_journal_id,v_control,'Reduce customer receivable',0,p_amount);
 else
  insert into public.erp_journal_lines(journal_entry_id,account_id,description,debit,credit) values
   (v_journal_id,v_control,'Reduce supplier payable',p_amount,0),(v_journal_id,v_cash,'Cash paid',0,p_amount);
 end if;
 update public.erp_cash_transactions set journal_entry_id=v_journal_id where id=v_id;
 return query select v_id,v_code,v_journal_code;
end $function$
;

CREATE OR REPLACE FUNCTION public.erp_create_stock_transfer(p_source_warehouse uuid, p_destination_warehouse uuid, p_transfer_date date, p_notes text, p_items jsonb)
 RETURNS TABLE(transfer_id uuid, transfer_code text)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_user uuid:=auth.uid(); v_id uuid; v_code text; v_item jsonb; v_product public.erp_products%rowtype; v_qty numeric(14,3); v_available numeric(14,3); v_line_id uuid;
begin
 if v_user is null or not private.is_admin() then raise exception 'Administrator access required'; end if;
 if p_source_warehouse=p_destination_warehouse then raise exception 'Source and destination warehouses must differ'; end if;
 if not exists(select 1 from public.erp_warehouses where id=p_source_warehouse and is_active) or not exists(select 1 from public.erp_warehouses where id=p_destination_warehouse and is_active) then raise exception 'Both warehouses must be active'; end if;
 if jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)=0 then raise exception 'At least one transfer item is required'; end if;
 insert into public.erp_stock_transfers as st(source_warehouse_id,destination_warehouse_id,transfer_date,notes,created_by)
 values(p_source_warehouse,p_destination_warehouse,coalesce(p_transfer_date,current_date),nullif(btrim(p_notes),''),v_user)
 returning st.id,st.transfer_code into v_id,v_code;
 for v_item in select value from jsonb_array_elements(p_items) loop
  select * into v_product from public.erp_products where id=(v_item->>'product_id')::uuid and is_active and product_type='goods' for update;
  if not found then raise exception 'Product not found or not a stock item'; end if;
  v_qty:=(v_item->>'quantity')::numeric; if v_qty<=0 then raise exception 'Quantity must be greater than zero'; end if;
  v_available:=coalesce((select sum(quantity_in-quantity_out) from public.erp_stock_movements where product_id=v_product.id and warehouse_id=p_source_warehouse),0);
  if v_available<v_qty then raise exception 'Insufficient source stock for % (available %, requested %)',v_product.product_name,v_available,v_qty; end if;
  insert into public.erp_stock_transfer_items(transfer_id,product_id,quantity,unit_cost) values(v_id,v_product.id,v_qty,v_product.cost_price) returning id into v_line_id;
  insert into public.erp_stock_movements(product_id,warehouse_id,movement_type,quantity_out,unit_cost,reference_type,reference_id,created_by,notes)
  values(v_product.id,p_source_warehouse,'transfer_out',v_qty,v_product.cost_price,'stock_transfer_line',v_line_id,v_user,v_code);
  insert into public.erp_stock_movements(product_id,warehouse_id,movement_type,quantity_in,unit_cost,reference_type,reference_id,created_by,notes)
  values(v_product.id,p_destination_warehouse,'transfer_in',v_qty,v_product.cost_price,'stock_transfer_line',v_line_id,v_user,v_code);
 end loop;
 return query select v_id,v_code;
end $function$
;

CREATE OR REPLACE FUNCTION public.erp_convert_sales_quote_to_invoice(p_quote_id uuid, p_warehouse_id uuid, p_due_date date)
 RETURNS TABLE(invoice_id uuid, invoice_code text, journal_code text, invoice_total numeric)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_quote public.erp_sales_quotes%rowtype; v_items jsonb; v_result record;
begin
 if auth.uid() is null or not private.is_admin() then raise exception 'Administrator access required'; end if;
 select * into v_quote from public.erp_sales_quotes where id=p_quote_id for update;
 if not found then raise exception 'Quote not found'; end if;
 if v_quote.status in ('converted','rejected','expired') then raise exception 'This quote cannot be converted'; end if;
 select jsonb_agg(jsonb_build_object('product_id',product_id,'quantity',quantity,'unit_price',unit_price) order by id)
 into v_items from public.erp_sales_quote_items where quote_id=p_quote_id;
 if v_items is null or jsonb_array_length(v_items)=0 then raise exception 'Quote has no items'; end if;
 select * into v_result from public.erp_post_sales_invoice(v_quote.customer_id,p_warehouse_id,current_date,p_due_date,'Converted from quote '||v_quote.quote_code,v_items);
 update public.erp_sales_quotes set status='converted' where id=p_quote_id;
 return query select v_result.invoice_id,v_result.invoice_code,v_result.journal_code,v_result.invoice_total;
end $function$
;

CREATE OR REPLACE FUNCTION public.erp_convert_purchase_order_to_bill(p_order_id uuid, p_supplier_invoice_number text, p_bill_date date, p_due_date date)
 RETURNS TABLE(bill_id uuid, bill_code text, journal_code text, bill_total numeric)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_order public.erp_purchase_orders%rowtype; v_items jsonb; v_result record;
begin
 if auth.uid() is null or not private.is_admin() then raise exception 'Administrator access required'; end if;
 select * into v_order from public.erp_purchase_orders where id=p_order_id for update;
 if not found then raise exception 'Purchase order not found'; end if;
 if v_order.status in ('received','cancelled') then raise exception 'This purchase order is already closed'; end if;
 select jsonb_agg(jsonb_build_object('product_id',product_id,'quantity',quantity-received_quantity,'unit_cost',unit_cost) order by id)
 into v_items from public.erp_purchase_order_items where order_id=p_order_id and quantity>received_quantity;
 if v_items is null or jsonb_array_length(v_items)=0 then raise exception 'No remaining quantities to receive'; end if;
 select * into v_result from public.erp_post_purchase_bill(v_order.supplier_id,v_order.warehouse_id,p_supplier_invoice_number,coalesce(p_bill_date,current_date),p_due_date,'Received against purchase order '||v_order.order_code,v_items);
 update public.erp_purchase_order_items set received_quantity=quantity where order_id=p_order_id;
 update public.erp_purchase_orders set status='received' where id=p_order_id;
 return query select v_result.bill_id,v_result.bill_code,v_result.journal_code,v_result.bill_total;
end $function$
;

CREATE TRIGGER erp_cash_transactions_code BEFORE INSERT ON public.erp_cash_transactions FOR EACH ROW EXECUTE FUNCTION private.assign_cash_transaction_code();
CREATE TRIGGER erp_journal_entries_code BEFORE INSERT ON public.erp_journal_entries FOR EACH ROW EXECUTE FUNCTION private.assign_aht_erp_code('journal_code', 'journal');
CREATE TRIGGER erp_products_code BEFORE INSERT ON public.erp_products FOR EACH ROW EXECUTE FUNCTION private.assign_aht_erp_code('product_code', 'product');
CREATE TRIGGER erp_purchase_bills_code BEFORE INSERT ON public.erp_purchase_bills FOR EACH ROW EXECUTE FUNCTION private.assign_aht_erp_code('bill_code', 'purchase');
CREATE TRIGGER erp_purchase_orders_code BEFORE INSERT ON public.erp_purchase_orders FOR EACH ROW EXECUTE FUNCTION private.assign_aht_erp_code('order_code', 'purchase_order');
CREATE TRIGGER erp_sales_invoices_code BEFORE INSERT ON public.erp_sales_invoices FOR EACH ROW EXECUTE FUNCTION private.assign_aht_erp_code('invoice_code', 'sale');
CREATE TRIGGER erp_sales_quotes_code BEFORE INSERT ON public.erp_sales_quotes FOR EACH ROW EXECUTE FUNCTION private.assign_aht_erp_code('quote_code', 'quote');
CREATE TRIGGER erp_stock_transfers_code BEFORE INSERT ON public.erp_stock_transfers FOR EACH ROW EXECUTE FUNCTION private.assign_aht_erp_code('transfer_code', 'transfer');
CREATE TRIGGER erp_suppliers_code BEFORE INSERT ON public.erp_suppliers FOR EACH ROW EXECUTE FUNCTION private.assign_aht_erp_code('supplier_code', 'supplier');
CREATE TRIGGER erp_warehouses_code BEFORE INSERT ON public.erp_warehouses FOR EACH ROW EXECUTE FUNCTION private.assign_aht_erp_code('warehouse_code', 'warehouse');

grant select,insert,update,delete on public.erp_accounts,public.erp_suppliers,public.erp_product_categories,public.erp_warehouses,public.erp_products,public.erp_sales_quotes,public.erp_sales_quote_items,public.erp_sales_invoices,public.erp_sales_invoice_items,public.erp_purchase_orders,public.erp_purchase_order_items,public.erp_purchase_bills,public.erp_purchase_bill_items,public.erp_stock_movements,public.erp_journal_entries,public.erp_journal_lines,public.erp_cash_transactions,public.erp_stock_transfers,public.erp_stock_transfer_items to authenticated;
grant select on public.erp_stock_balances,public.erp_customer_balances,public.erp_supplier_balances,public.erp_trial_balance,public.erp_vat_summary,public.erp_income_statement to authenticated;
revoke all on public.erp_accounts,public.erp_suppliers,public.erp_product_categories,public.erp_warehouses,public.erp_products,public.erp_sales_quotes,public.erp_sales_quote_items,public.erp_sales_invoices,public.erp_sales_invoice_items,public.erp_purchase_orders,public.erp_purchase_order_items,public.erp_purchase_bills,public.erp_purchase_bill_items,public.erp_stock_movements,public.erp_journal_entries,public.erp_journal_lines,public.erp_cash_transactions,public.erp_stock_transfers,public.erp_stock_transfer_items from anon;
revoke all on function private.next_aht_erp_code(text) from public,anon,authenticated;
revoke all on function private.assign_aht_erp_code() from public,anon,authenticated;
revoke all on function private.assign_cash_transaction_code() from public,anon,authenticated;
revoke all on function public.erp_post_sales_invoice(uuid,uuid,date,date,text,jsonb) from public,anon;
revoke all on function public.erp_post_purchase_bill(uuid,uuid,text,date,date,text,jsonb) from public,anon;
revoke all on function public.erp_create_sales_quote(uuid,date,date,text,jsonb) from public,anon;
revoke all on function public.erp_create_purchase_order(uuid,uuid,date,date,text,jsonb) from public,anon;
revoke all on function public.erp_create_manual_journal(date,text,jsonb) from public,anon;
revoke all on function public.erp_post_cash_transaction(text,uuid,uuid,date,numeric,text) from public,anon;
revoke all on function public.erp_create_stock_transfer(uuid,uuid,date,text,jsonb) from public,anon;
revoke all on function public.erp_convert_sales_quote_to_invoice(uuid,uuid,date) from public,anon;
revoke all on function public.erp_convert_purchase_order_to_bill(uuid,text,date,date) from public,anon;
grant execute on function public.erp_post_sales_invoice(uuid,uuid,date,date,text,jsonb) to authenticated;
grant execute on function public.erp_post_purchase_bill(uuid,uuid,text,date,date,text,jsonb) to authenticated;
grant execute on function public.erp_create_sales_quote(uuid,date,date,text,jsonb) to authenticated;
grant execute on function public.erp_create_purchase_order(uuid,uuid,date,date,text,jsonb) to authenticated;
grant execute on function public.erp_create_manual_journal(date,text,jsonb) to authenticated;
grant execute on function public.erp_post_cash_transaction(text,uuid,uuid,date,numeric,text) to authenticated;
grant execute on function public.erp_create_stock_transfer(uuid,uuid,date,text,jsonb) to authenticated;
grant execute on function public.erp_convert_sales_quote_to_invoice(uuid,uuid,date) to authenticated;
grant execute on function public.erp_convert_purchase_order_to_bill(uuid,text,date,date) to authenticated;

commit;
