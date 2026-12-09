# AHT ERP Offline — Digital Baseline & Functional Specification

**Document status:** Baseline captured for the PHP/LAN edition.  
**Source repository:** `secretzoneoffical-collab/ahttechnology-website`  
**Source branch:** `feature/aht-erp-core-modules`  
**Source commit captured:** `2d2b0532a179f368f35fe9adc21cbb1b646eb0f5`  
**Target branch:** `offline/php-lan-baseline`  
**Purpose:** Preserve the current AHT ERP design, workflows, business rules, and implementation boundaries before creating a separate offline/local-network implementation.

> This document is a functional and technical baseline, not a claim that every item below is production-complete. The status labels distinguish implemented behavior from known gaps and items requiring verification.

---

## 1. Product definition

AHT ERP is the internal business-management system of AHT — Ali Hany Technology. The current web edition is embedded in the AHT website/admin portal. The offline edition will be a separate PHP application hosted on a server inside the customer's premises and accessed by authorized computers through the local network (LAN), without requiring internet access for normal daily operation.

### 1.1 Offline edition goals

- One central local server hosts the PHP application and database.
- Workstations access the system through a browser using the LAN address or local DNS name.
- All users read/write the same central database.
- Core operations continue when the internet is disconnected.
- Internet is not a runtime dependency for login, sales, purchasing, inventory, accounting, projects, or reports.
- Backups are stored locally; an optional off-site copy can be added later but must not be required for operation.
- No production deployment or changes to the current online branch are part of this baseline task.

### 1.2 Proposed technology direction

| Layer | Proposed technology |
|---|---|
| Backend | PHP 8.4+ (select a currently supported stable release when implementation starts) |
| Application framework | Laravel |
| Database | PostgreSQL local instance |
| Frontend | Blade + Bootstrap + JavaScript, Arabic RTL |
| Web server | Nginx or Apache on the local server |
| Runtime | Linux server preferred; Windows Server/local Windows host can be evaluated separately |
| Client access | Browser over LAN; no client-side installation required |
| PDF/printing | Server-side PDF generation and browser printing |
| Source control | Separate Git branch; preserve online branch unchanged |

The exact PHP/Laravel/PostgreSQL versions and server OS must be pinned in an Architecture Decision Record before coding. The application must not depend on Supabase, Vercel, hosted authentication, remote fonts, CDNs, or external APIs for core functionality.

---

## 2. Source application and design language

### 2.1 Current application shell

The current ERP is an Admin-only area inside the AHT website. The ERP pages are under `/admin` and use the existing authenticated administrator session.

Main ERP navigation areas currently present in the source:
- Dashboard
- Accounting
- Customers
- Inventory
- Projects
- Purchases
- Service requests
- Sales
- Team / users

The public AHT website, customer self-registration, staff portal, and customer project portal exist in the same repository, but the first offline ERP scope should prioritize the internal ERP/Admin experience. Customer/staff portal parity is a separate scope decision and must not be assumed silently.

### 2.2 Visual design

Preserve the current AHT admin visual language:
- Dark navy / blue / cyan identity with white and light neutral surfaces.
- Professional business software appearance; compact but readable data tables.
- Arabic-first interface with correct RTL layout.
- Clear page heading, short explanatory subtitle, summary count/stat cards, action forms, and data tables.
- Consistent form labels, validation feedback, empty states, loading/error states, and confirmation before destructive actions.
- Currency display in EGP, with localized Arabic number formatting where appropriate.
- Document identifiers remain readable in LTR direction even inside RTL pages.
- Responsive layout for desktop/tablet; the primary target is office desktop screens.

The current CSS source is `app/globals.css`; the admin shell is in `app/admin/layout.tsx`. Treat these as the visual reference, not as code to port literally.

---

## 3. Functional modules and workflows

## 3.1 Dashboard

**Current source behavior:** The Admin dashboard presents business/ERP overview information and a combined financial activity chart.

Required dashboard structure for the offline edition:
- Welcome / page heading.
- Summary cards for relevant business indicators.
- Financial activity chart.
- Quick navigation to core modules.
- Useful empty states when no transactions exist.

### Combined financial activity chart

One combined chart with six independent series, each with its own color:

| Series | Color |
|---|---|
| Sales | Blue |
| Purchases | Orange |
| Receipts | Green |
| Payments | Red |
| Other revenue | Purple |
| Other expenses | Yellow |

Chart behavior:
- Switch between the latest 6 months and 12 months.
- Click a legend item to emphasize that series and visually dim the others.
- Show a tooltip/value when hovering or selecting a plotted point.
- Responsive layout; allow horizontal scrolling on narrow screens if required.
- Aggregate by calendar month.
- Do not fabricate values: months without activity display zero.
- Sales and purchases are based on posted documents; cash receipts/payments are sourced from posted cash transactions; other revenue/expenses are derived from posted manual journal lines and account classifications.
- Before release, verify the source queries against the actual database schema and ensure draft/unposted records are excluded consistently.

## 3.2 Customers

The ERP uses the AHT CRM customer master as the customer reference.

Required customer information supported by the current project context:
- Customer/person or company name.
- Company name where applicable.
- Contact information and address fields available in the CRM.
- Customer notes and linked service/project history where applicable.
- Customer code / stable internal identifier as implemented by the source CRM.

Business rules:
- Sales invoices must reference an existing customer.
- Customer balances are calculated from posted sales invoices and customer receipt vouchers; they are not a manually editable number.
- Customer statements should be based on dated transactions and show opening/closing balance when statement functionality is added.
- The invoice itself does not mean that money has been received.

## 3.3 Suppliers

Supplier master fields in the ERP schema include:
- Supplier code (generated).
- Supplier name and company name.
- Tax number.
- Email, phone, address.
- Opening balance.
- Notes and active/inactive state.

Business rules:
- Purchase bills reference an existing supplier.
- Supplier balances are calculated from posted purchase bills and supplier payment vouchers.
- A purchase bill is separate from the payment made to the supplier.

## 3.4 Projects

Projects are linked to a CRM customer and managed independently from invoices.

Current project-management model includes:
- Project code, name, description, status, progress percentage, start date, due date.
- Customer link.
- Assigned internal team members.
- Ordered project stages/milestones.
- Tasks with assignee, due dates, status, and customer-visibility control.
- Project updates/timeline.
- Project files with controlled customer visibility.

Project statuses used by the source:
- planned
- active
- on_hold
- completed
- cancelled

Business rules:
- A project belongs to one CRM customer.
- A project can contain multiple stages and tasks.
- Staff assignments are explicit.
- Customer-visible and internal-only content must remain separate.
- In the initial internal ERP, project management must be available to Admin; staff/customer portal permissions can be added as a separate phase.

### Project-to-invoice relationship — approved decision

- Linking an invoice to a project is **optional**.
- Each invoice can be linked to **zero or one project only**.
- An invoice must not be forced to belong to a project.
- Project association is a reference/link; it does not replace customer, accounting, inventory, or payment relationships.
- The project and invoice customer should be validated for consistency before posting/linking.

The current source migration adds optional project references to sales invoices and purchase bills. Confirm the intended business use for purchase-bill project links during detailed design; the approved user decision was that invoice-to-project linking is optional and one project maximum per invoice.

## 3.5 Sales

Current sales features:
- Multi-line sales quotations.
- Quote validity date.
- Per-line quantity, unit price, tax rate, and line total.
- Convert a quotation into a sales invoice.
- Sales invoices support stock goods and non-stock services.
- Invoice date, due date, customer, warehouse, notes, subtotal, tax, total, cost total, status.
- Posted sales invoice creates inventory and accounting effects atomically.

Sales workflow:
1. Select an existing customer.
2. Create quotation and add one or more product/service lines.
3. Save as draft/quotation.
4. Convert the quotation to a sales invoice when accepted.
5. Select the warehouse for stock items.
6. Validate stock availability.
7. Post the invoice.
8. On successful posting, create stock-out movements for goods, cost-of-goods-sold entry, tax entry, and balanced journal entry.
9. Customer balance increases by the posted invoice total.
10. Receive money separately through a customer receipt voucher.

Rules:
- Posting is blocked when available stock is insufficient.
- Service lines do not create stock movements or goods-cost entries.
- Posting must be atomic: either all required effects succeed or none do.
- A quotation is not a posted invoice and must not affect customer balances, inventory, or ledger balances.
- A draft invoice must not affect balances or stock.
- Avoid duplicate posting.

## 3.6 Purchases

Current purchasing features:
- Multi-line purchase orders.
- Supplier and expected/actual document dates.
- Purchase order items with quantities and unit prices.
- Convert/receive remaining purchase-order quantities into a supplier bill.
- Multi-line purchase bills.
- Supplier invoice number.
- Warehouse assignment, dates, due date, notes, subtotal, tax, total, status.
- Posted bill creates stock-in movements and accounting effects atomically.

Purchasing workflow:
1. Select supplier.
2. Create purchase order with one or more items.
3. Receive the goods / convert the remaining quantity to a purchase bill.
4. Select the receiving warehouse.
5. Validate quantities and costs.
6. Post purchase bill.
7. On successful posting, increase stock, update the stored product cost, record input VAT, and create a balanced journal entry.
8. Supplier balance increases by the posted bill total.
9. Pay supplier separately using a supplier payment voucher.

Rules:
- Purchase order alone does not increase stock or supplier balance.
- Draft purchase bill does not affect stock or ledger.
- Posting is atomic.
- Avoid duplicate posting and duplicate stock receipt.
- Partial receiving should be supported consistently with the source workflow; verify remaining-quantity edge cases during parity testing.

## 3.7 Inventory

Current inventory capabilities:
- Product/service master.
- Product categories.
- Barcode.
- Unit of measure.
- Sale price and cost price.
- Tax rate and taxable flag.
- Reorder level.
- Multiple warehouses.
- Stock balances per product and warehouse.
- Stock transfer between warehouses.
- Low-stock / reorder-level warning.

Product types:
- Goods / stock item.
- Service / non-stock item.

Rules:
- Service records are excluded from warehouse balances.
- Stock balance is derived from the stock movement ledger; it is not edited directly.
- A warehouse transfer creates a source-out movement and destination-in movement.
- A transfer must preserve total stock across warehouses.
- Transfer posting validates available source stock and records both sides in one transaction.
- Do not allow negative stock through ordinary sales/transfer posting unless a later approved policy explicitly permits it.
- Reorder warnings compare on-hand quantity with the product reorder level.

### Tax behavior

- Default VAT rate for a newly created taxable item is 14%.
- Tax can be enabled/disabled per product.
- The stored tax rate is product-level and is used to calculate document line tax.
- Do not blindly apply VAT to every product when its taxable flag is disabled.
- Tax calculations must be consistent between quotation, invoice, purchase bill, reports, and journal entries.
- Tax law/e-invoicing compliance is not implied by the existence of a 14% calculation.

## 3.8 Accounting

The current accounting core includes:
- Chart of accounts.
- Journal entries and journal lines.
- Balanced debit/credit validation for manual journals.
- Automatic journal posting from sales invoices, purchase bills, customer receipts, and supplier payments.
- Customer and supplier balance summaries.
- Trial balance.
- VAT summary.
- Income statement.

Seeded account categories include:
- Cash
- Banks
- Accounts receivable
- Inventory
- Accounts payable
- Input VAT
- Output VAT
- Capital
- Sales revenue
- Cost of goods sold
- Operating expenses

Accounting rules:
1. Every posted journal entry must balance: total debit equals total credit.
2. Draft documents do not create posted ledger effects.
3. Posted sales invoices create receivable/revenue/tax/cost entries as appropriate.
4. Posted purchase bills create inventory/input-tax/payable entries as appropriate.
5. Customer receipts reduce customer receivables and increase the selected cash/bank account.
6. Supplier payments reduce supplier payables and reduce the selected cash/bank account.
7. Receipts and payments are separate documents from invoices/bills.
8. Customer/supplier balances are derived from posted source documents and cash transactions, not manually overwritten.
9. Receipt/payment posting must not exceed the outstanding balance under the current source rule.
10. Receipt/payment must use an active cash or bank account.
11. Manual journals must be balanced and use valid accounts.
12. Reversals, fiscal periods, and immutable audit history are required before statutory/production-grade accounting claims.

### Important accounting distinction

- Sales invoice = amount owed by customer.
- Customer receipt = money actually collected.
- Purchase bill = amount owed to supplier.
- Supplier payment = money actually paid.
- The system must show outstanding customer and supplier balances.
- Partial and full receipts/payments must be supported without editing the original invoice/bill.

## 3.9 Cash and bank transactions

Current source uses a cash transaction model for customer receipts and supplier payments, with a cash/bank account reference.

Required offline behavior:
- Receipt voucher and payment voucher are distinct transaction types.
- Store date, amount, account, party, reference/document number, notes, status, and creator.
- Validate available outstanding amount before posting.
- Posting creates a journal entry and updates derived balances.
- Provide a transaction register and links back to the related customer/supplier and source invoice/bill where available.
- Bank reconciliation is a known future gap, not an existing completed feature.

---

## 4. Document numbering

Document codes are generated by the database, not typed manually. Preserve the following formats:

| Record | Code format |
|---|---|
| Supplier | `AHT-SUP-YYYY-00001` |
| Product / item | `AHT-ITM-YYYY-00001` |
| Warehouse | `AHT-WH-YYYY-00001` |
| Sales quotation | `AHT-QUO-YYYY-00001` |
| Sales invoice | `AHT-SAL-YYYY-00001` |
| Purchase order | `AHT-PO-YYYY-00001` |
| Purchase bill | `AHT-PUR-YYYY-00001` |
| Journal | `AHT-JRN-YYYY-00001` |
| Receipt | `AHT-RCV-YYYY-00001` |
| Payment | `AHT-PAY-YYYY-00001` |
| Stock transfer | `AHT-TRF-YYYY-00001` |
| Project | Preserve the existing CRM/project code generator and format from the source schema. |

Number generation must be concurrency-safe. Numbers should not collide when two LAN users create documents simultaneously. Gaps are acceptable; reuse of an issued number is not.

---

## 5. Data model inventory

The source ERP migration defines or uses these core database objects:

### Accounting
- `erp_accounts`
- `erp_journal_entries`
- `erp_journal_lines`

### Parties
- Existing CRM `customers`
- `erp_suppliers`

### Products and inventory
- `erp_product_categories`
- `erp_products`
- `erp_warehouses`
- `erp_stock_movements`
- `erp_stock_transfers`
- `erp_stock_transfer_items`
- View: `erp_stock_balances`

### Sales
- `erp_sales_quotes`
- `erp_sales_quote_items`
- `erp_sales_invoices`
- `erp_sales_invoice_items`

### Purchasing
- `erp_purchase_orders`
- `erp_purchase_order_items`
- `erp_purchase_bills`
- `erp_purchase_bill_items`

### Cash / balances / reports
- `erp_cash_transactions`
- Views: `erp_customer_balances`, `erp_supplier_balances`, `erp_trial_balance`, `erp_vat_summary`, `erp_income_statement`

### Project management
- Existing `projects`
- `customer_users`
- `project_team`
- `project_stages`
- `project_tasks`
- `project_updates`
- `project_files`

The exact column definitions, constraints, foreign keys, indexes, triggers, and stored-function behavior must be derived from the versioned SQL migrations and source code. This summary is not a substitute for the migration definitions.

---

## 6. Transaction posting services

The source uses database-side posting functions. The PHP implementation must preserve their business guarantees, even if the implementation moves into Laravel service classes and database transactions.

Source function names:
- `erp_create_sales_quote`
- `erp_convert_sales_quote_to_invoice`
- `erp_post_sales_invoice`
- `erp_create_purchase_order`
- `erp_convert_purchase_order_to_bill`
- `erp_post_purchase_bill`
- `erp_create_manual_journal`
- `erp_post_cash_transaction`
- `erp_create_stock_transfer`

Implementation requirements:
- Use database transactions for every posting workflow.
- Lock affected stock/balance rows where required to prevent race conditions.
- Validate user input server-side.
- Recalculate totals/taxes on the server; never trust browser-calculated totals.
- Make posting idempotent or reject repeat posting safely.
- Persist source-document-to-journal relationships.
- Persist stock movements and accounting entries in the same transaction as document posting.
- Keep a clear audit trail: who created, edited, posted, reversed, and when.
- Use decimal-safe numeric handling; do not use binary floating-point for money.

---

## 7. Offline/LAN architecture requirements

### 7.1 Runtime topology

`LAN workstations → local web server (Laravel/PHP) → local PostgreSQL database`

- The server has a fixed LAN IP or reserved DHCP address.
- Clients use a stable local DNS name where available.
- Only the local server needs the application runtime and database.
- The browser UI and static assets are served from the local server.
- Core operation must not load fonts, JavaScript, CSS, icons, maps, or libraries from public CDNs.
- The system clock/timezone must be configured consistently (Egypt time, with dates stored consistently).
- Network interruption must show a clear save/connection error; it must not report success when the server did not commit the transaction.

### 7.2 Multi-user concurrency

- Multiple users can work simultaneously from different workstations.
- All transactions are committed centrally.
- Use database constraints, transactions, row locks, and unique document-number sequences.
- Prevent two sales users from consuming the same final stock quantity.
- Prevent duplicate receipts/payments caused by double-clicks or retries.
- Provide clear conflict messages if a record changed after it was loaded.

### 7.3 Authentication and authorization

- Local login must work without external identity providers.
- Passwords must be hashed using Laravel's supported secure password hashing.
- Sessions must be server-side and protected.
- Initial deployment must include a secure first-admin setup process.
- Role/permission design must be decided before production rollout. Do not assume the current single-admin model is sufficient for a multi-workstation ERP.
- At minimum, distinguish system administrator and normal users; detailed module/action permissions are a separate approved scope decision.
- Password reset must be possible through a controlled local admin process if email is unavailable.

### 7.4 Backup and recovery

- Local scheduled database backups.
- Backup destination must be configurable (separate disk/NAS/network share).
- Restore procedure must be documented and tested.
- Backups must not be stored only on the same physical disk as the database.
- Backup/restore is a release acceptance requirement for an offline business system.

### 7.5 Installation and maintenance

- Provide a repeatable installer/deployment guide.
- Configure local web server, PHP extensions, PostgreSQL, environment settings, file permissions, and firewall.
- Provide health/status page for database and storage availability.
- Define upgrade/migration process that preserves customer data.
- Provide application logs and database error logs without exposing secrets.
- Avoid internet dependencies at runtime; updates can be delivered manually as signed/reviewed packages.

---

## 8. Known gaps and non-goals in the source baseline

The source implementation notes explicitly identify the following as not yet complete or requiring more work:
- Sales returns and purchase returns with reversal journals and stock movements.
- Opening balances and controlled stock adjustments / physical stock counts.
- Detailed customer and supplier statements, ageing, due-date tracking, and credit limits.
- Cash/bank reconciliation and bank statement import.
- Full balance sheet and cash-flow reporting.
- Fiscal periods and closing controls.
- Audit trail and immutable reversal workflows.
- Costing policy selection; current source uses stored product cost price and does not implement weighted-average/FIFO valuation.
- More extensive permission, concurrency, negative-stock, and accounting regression tests.
- Cross-customer portal isolation tests for the existing web customer/staff project portal.
- Recovery of all legacy migration SQL files for a fully reproducible fresh online database install.

Do not represent these items as already delivered. The offline edition may include them later only through explicit scope and design decisions.

---

## 9. Parity and acceptance test plan

The offline edition must pass at least the following end-to-end tests before it is considered equivalent to the current ERP core:

### Sales and receivables
1. Create customer.
2. Create taxable and non-taxable goods/services.
3. Create quotation with multiple lines.
4. Convert quotation to invoice.
5. Attempt to post invoice with insufficient stock; verify rejection and no partial effects.
6. Post invoice with sufficient stock.
7. Verify stock-out movement and cost-of-goods-sold journal.
8. Verify customer balance increases.
9. Record partial receipt; verify remaining balance.
10. Record final receipt; verify balance becomes zero.
11. Verify duplicate posting/receipt is prevented.

### Purchases and payables
1. Create supplier.
2. Create purchase order with multiple lines.
3. Receive all or part of the order into a purchase bill.
4. Post purchase bill.
5. Verify stock-in movement and product cost update.
6. Verify input VAT and balanced journal.
7. Verify supplier balance increases.
8. Record partial supplier payment and then final payment.
9. Verify supplier balance and cash/bank account effects.
10. Verify duplicate posting/payment is prevented.

### Inventory
1. Create at least two warehouses.
2. Receive stock into warehouse A.
3. Transfer stock from A to B.
4. Verify paired stock movements.
5. Verify total stock is unchanged.
6. Attempt transfer beyond available quantity; verify rejection.
7. Verify reorder-level warning.
8. Verify service items never appear as stock.

### Accounting
1. Create manual journal with equal debit/credit; post successfully.
2. Attempt unbalanced journal; reject.
3. Verify trial balance balances.
4. Verify VAT summary and income statement against source transactions.
5. Verify drafts do not affect posted reports.
6. Verify customer/supplier balances reconcile with invoices/bills and receipts/payments.

### Projects
1. Create project linked to customer.
2. Add stages and tasks.
3. Assign staff.
4. Link a sales invoice to zero or one project.
5. Verify invoice cannot be linked to multiple projects.
6. Verify customer mismatch is rejected or explicitly resolved.
7. Verify project progress and status calculations.

### LAN / offline operation
1. Disconnect internet while keeping LAN active; log in and complete core workflows.
2. Use at least three workstations simultaneously.
3. Attempt simultaneous sale of the last available quantity; ensure no overselling.
4. Verify unique document numbering under concurrent creation.
5. Disconnect one workstation during save; verify no false success or duplicate posting.
6. Restart local server and confirm data persists.
7. Create backup and restore it to a test database.
8. Verify no external network/CDN request is required for core screens.

---

## 10. Porting strategy

Do not copy the Next.js/Supabase code mechanically into PHP. Port the **business rules, data model, workflows, UI information architecture, and visual language**.

Recommended implementation order:
1. Freeze and review this baseline.
2. Write Architecture Decision Record for PHP/Laravel/local PostgreSQL and local server OS.
3. Create a schema mapping from source tables/views/functions to Laravel migrations/models/services.
4. Implement authentication, local admin bootstrap, users, roles, and audit foundation.
5. Implement master data: customers, suppliers, products, categories, warehouses, chart of accounts.
6. Implement inventory ledger and stock transfers.
7. Implement sales quotations and invoice posting.
8. Implement purchase orders and bill posting.
9. Implement cash receipts/payments and customer/supplier balances.
10. Implement journals and financial reports.
11. Implement projects and optional invoice-project link.
12. Rebuild the dashboard and six-series financial chart.
13. Implement local backup/restore and installation package.
14. Run parity, concurrency, and no-internet acceptance tests.

---

## 11. Baseline status summary

| Area | Source baseline status |
|---|---|
| Admin ERP shell and navigation | Implemented in source |
| Dashboard and financial chart | Implemented in source; live data/query verification still required |
| Customers / CRM | Existing source module |
| Suppliers | ERP source module implemented |
| Product/service catalog | Implemented |
| Multiple warehouses | Implemented |
| Stock ledger and transfers | Implemented |
| Sales quotations and invoices | Implemented |
| Purchase orders and bills | Implemented |
| Journal posting | Core implemented |
| Receipts and payments | Core implemented |
| Customer/supplier balances | Derived views implemented |
| Project management | Admin project experience implemented; identity isolation tests remain |
| Optional invoice-project association | Approved and added to source schema |
| Returns / stock counts / opening balances | Not complete |
| Full statutory accounting | Not complete |
| Local offline runtime | Not implemented yet |
| LAN concurrency validation | Not complete |
| Local backup/restore | Not implemented yet |

---

## 12. Source-of-truth files

Use these files from the source branch as the implementation reference:
- `docs/ERP_MODULES_IMPLEMENTATION.md` — current ERP core scope, tables, posting functions, generated codes, tax behavior, smoke test, known gaps.
- `docs/PROJECT_MANAGEMENT_SPEC.md` — project model, customer/staff visibility, security model, project implementation status.
- `supabase/migrations/20261209151520_aht_erp_core_accounting_sales_purchases_inventory.sql` — core ERP schema and database logic.
- `supabase/migrations/20261209182300_aht_erp_optional_project_links_on_invoices.sql` — optional project references on invoices.
- `app/admin/page.tsx` — dashboard and financial aggregation.
- `components/erp-financial-chart.tsx` — six-series chart behavior.
- `app/admin/layout.tsx` — Admin shell.
- `app/admin/accounting/page.tsx` — accounting page.
- `app/admin/sales/page.tsx` — sales page.
- `app/admin/purchases/page.tsx` — purchases page.
- `app/admin/inventory/page.tsx` — inventory page.
- `app/admin/projects/page.tsx` and project detail/actions — project workflows.
- `app/globals.css` — visual styling reference.

**Important:** the source branch remains the online implementation. All PHP/LAN work must happen on `offline/php-lan-baseline` or later branches created from it. Do not merge offline work into the online feature branch or deploy it to the online production site.
