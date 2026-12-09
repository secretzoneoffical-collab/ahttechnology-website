# AHT ERP Core Modules — Implementation Notes

## Scope delivered in the current development branch

The ERP modules are implemented in the AHT admin portal and use the existing authenticated administrator session. They are not exposed in the public customer portal.

### Accounting
- Base chart of accounts seeded for cash, banks, receivables, inventory, payables, VAT input/output, capital, sales, cost of goods sold and operating expenses.
- Journal entries and journal lines with balanced debit/credit validation for manual journals.
- Automatic journal posting for sales invoices, purchase bills, customer receipts and supplier payments.
- Customer receipt and supplier payment vouchers reduce open balances and cannot exceed the outstanding amount.
- Customer and supplier balance summaries are calculated from posted invoices/bills and cash vouchers.
- Customer and supplier outstanding-balance views derived from posted documents and cash transactions.
- Receipt and payment posting is limited to available customer receivables / supplier payables and uses an active cash or bank account.

### Sales
- Multi-line sales quotations with validity dates and per-item tax calculation.
- Convert a quotation into a sales invoice using a selected warehouse; successful conversion marks the quote as converted.
- Multi-line sales invoices for both stock goods and non-stock services. Service lines do not create stock movements or goods-cost entries.
- Invoice posting is atomic: validates stock, creates stock-out movements, calculates tax, records cost of goods sold and creates a balanced journal entry.
- Prevents sales posting when available stock is insufficient.

### Purchasing
- Supplier master records with generated supplier codes.
- Multi-line purchase orders.
- Receive the remaining quantity on a purchase order into a supplier bill; successful receipt marks the order as received.
- Multi-line purchase bills.
- Purchase bill posting is atomic: creates stock-in movements, updates product cost, calculates input VAT and creates a balanced journal entry.

### Inventory
- Product and service master with barcode, category, unit, cost/sale prices, taxability and reorder level. Service records are excluded from warehouse balances.
- Multiple warehouses.
- Stock balances are calculated from the stock movement ledger, not edited directly.
- Warehouse transfers create paired source-out and destination-in movements and preserve total stock.
- Transfer posting validates available source stock and records both sides in one transaction.
- Reorder-level warnings are displayed in the inventory screen.

## Database objects

Core tables include:
- `erp_accounts`, `erp_journal_entries`, `erp_journal_lines`
- `erp_suppliers`
- `erp_product_categories`, `erp_products`, `erp_warehouses`, `erp_stock_movements`
- `erp_sales_quotes`, `erp_sales_quote_items`, `erp_sales_invoices`, `erp_sales_invoice_items`
- `erp_purchase_orders`, `erp_purchase_order_items`, `erp_purchase_bills`, `erp_purchase_bill_items`
- `erp_cash_transactions`
- `erp_stock_transfers`, `erp_stock_transfer_items`

Views:
- `erp_stock_balances`
- `erp_customer_balances`
- `erp_supplier_balances`
- `erp_trial_balance`
- `erp_vat_summary`
- `erp_income_statement`

Posting functions:
- `erp_create_sales_quote`
- `erp_convert_sales_quote_to_invoice`
- `erp_post_sales_invoice`
- `erp_create_purchase_order`
- `erp_convert_purchase_order_to_bill`
- `erp_post_purchase_bill`
- `erp_create_manual_journal`
- `erp_post_cash_transaction`
- `erp_create_stock_transfer`

All ERP tables are protected by row-level security with administrator-only policies. Posting functions validate the active administrator server-side.

## Generated document codes

Codes are generated in the database and are not manually entered:
- Supplier: `AHT-SUP-YYYY-00001`
- Product: `AHT-ITM-YYYY-00001`
- Warehouse: `AHT-WH-YYYY-00001`
- Quotation: `AHT-QUO-YYYY-00001`
- Sales invoice: `AHT-SAL-YYYY-00001`
- Purchase order: `AHT-PO-YYYY-00001`
- Purchase bill: `AHT-PUR-YYYY-00001`
- Journal: `AHT-JRN-YYYY-00001`
- Receipt: `AHT-RCV-YYYY-00001`
- Payment: `AHT-PAY-YYYY-00001`
- Stock transfer: `AHT-TRF-YYYY-00001`

## Tax behavior

Tax is calculated per product. A newly created taxable product defaults to 14%, and the user can disable tax for that product or change its rate. The system does not force 14% onto every product regardless of classification.

## Validation performed

A rollback-only database smoke test exercised:
1. Purchase bill posting and stock receipt.
2. Sales invoice posting and stock deduction.
3. Sales quotation creation.
4. Purchase order creation.
5. Balanced manual journal creation.
6. Customer receipt and supplier payment posting.
7. Warehouse transfer with stock balance preserved.
8. Purchase-order receipt and quotation-to-invoice conversion.
9. Service invoice posting without stock movements.

The smoke test used a transaction that was rolled back, so it did not leave test customers, suppliers, products, invoices, payments or transfers in the live database. Sequence values may have gaps because generated sequences are intentionally never reused.

The last successful preview build passed TypeScript checks and production compilation. The latest service-item, document-conversion and financial-report additions are pending the current preview build.

## Remaining work before calling this a full ERP

The current delivery is a working core, not a finished statutory accounting package. Still required:
- Quote-to-invoice conversion and purchase-order-to-receipt/bill conversion.
- Sales returns and purchase returns with reversal journals and stock movements.
- Opening balances and controlled stock adjustments / physical stock counts.
- Detailed customer and supplier statements, ageing, due-date tracking and credit limits.
- Cash/bank reconciliation and bank statement import.
- Full balance sheet, cash-flow, and tax-return reports (trial balance, income statement and VAT summary views are now available in the current core).
- Fiscal periods, closing controls, audit trail and immutable reversal workflows.
- Costing policy selection (currently uses the product's stored cost price, not weighted-average/FIFO valuation).
- More extensive permission, concurrency, negative-stock and accounting regression tests.
