# AHT ERP — Excel Import & Export Specification

Status: Approved scope; implementation pending.
Branch: `feature/aht-erp-core-modules`

## Product decision

Provide one consistent Excel workspace across the ERP. The required workbook format is Microsoft Excel `.xlsx` (not CSV renamed to XLSX). Every import must use a downloadable template and a preview/validation/confirmation flow. Every export must respect the current filters and selected columns.

## Supported modules

### Master data (import + export)
- Customers
- Suppliers
- Products and services, including categories, units, barcode, prices, taxability, tax rate and reorder level
- Warehouses
- Chart of accounts (controlled import; account codes and parent relationships validated)

### Operational documents (import + export, subject to workflow controls)
- Sales quotations and quotation lines
- Sales invoices and invoice lines
- Purchase orders and purchase-order lines
- Purchase bills and bill lines
- Projects, project stages and tasks
- Stock transfers and transfer lines
- Opening stock / opening balances only through a dedicated controlled opening process

### Financial records (controlled import + export)
- Customer receipts and supplier payments
- Manual journal entries and journal lines
- Financial account opening balances

Financial imports must never silently post. Import creates a validated draft/batch; posting requires the existing accounting validations and a separate explicit confirmation. A posted document is never overwritten by a re-import. Corrections use reversal/credit/debit workflows rather than destructive edits.

### Reports (export only)
- Customer and supplier balances and statements
- Stock balances and movement reports
- Trial balance, VAT summary and income statement
- Sales, purchasing, cash/bank, project and task reports

## Standard user experience

Each supported list page gets an Excel actions area:
- `تصدير Excel`
- `استيراد Excel` (only for import-enabled modules)
- `تحميل نموذج Excel`

Import wizard:
1. Select an `.xlsx` file and the target import type.
2. Parse and preview rows without writing business records.
3. Map columns when headers differ from the template; show required/optional fields.
4. Validate required fields, formats, references, duplicate keys, dates, numeric ranges, tax settings and business rules.
5. Show row-level errors and warnings with row number, field and explanation; allow downloading an error workbook.
6. Confirm import. Persist valid records in a single atomic batch where possible; if partial acceptance is explicitly supported, show exactly which rows were accepted and rejected.
7. Show a durable import summary and batch ID for audit/support.

Export wizard:
1. Default to current search, filters, date range and sorting.
2. Allow selecting available columns.
3. Export all matching rows, not just the currently visible page, subject to safe row/file limits.
4. Use Arabic headers, preserve identifiers as text, use real date/numeric cell types, and include a generation timestamp and applied-filter summary in workbook metadata or a cover sheet.

## Data integrity and security

- Admin-only server-side authorization on every template, import, preview, confirm and export endpoint.
- Validate file extension and actual workbook content; limit file size, sheet count, row count and processing time.
- Reject macro-enabled files, external links, formulas in import cells and malformed workbooks.
- Never trust client-supplied IDs, account codes, warehouse IDs or posting state; resolve references server-side.
- Protect against spreadsheet formula injection on exported text values (values beginning with `=`, `+`, `-`, or `@`).
- Use idempotency keys / import batch hashes to prevent accidental duplicate submissions.
- Record uploader, timestamp, module, file hash, counts, validation results and outcome in an import audit log.
- Use database transactions and concurrency-safe code generation; rollback a failed atomic batch.
- Do not allow import to bypass stock availability, balanced journal, tax, customer/supplier balance, invoice-project (maximum one project per invoice) or document status rules.
- Do not import derived balances as ordinary editable fields. Opening balances and stock opening quantities must use dedicated controlled workflows.

## Technical implementation guidance

- Use a maintained server-side `.xlsx` parser/writer; do not rely on a CDN or browser-only parsing for trusted imports.
- Keep workbook parsing and validation separate from database writes.
- Implement reusable shared services for template generation, parsing, column mapping, validation, export formatting and import-batch audit.
- Implement module-specific adapters so every entity uses its existing Supabase schema and business posting functions.
- For exports, query all filtered rows server-side with pagination/chunking; do not export only the 200 rows currently displayed by a page.
- Keep all core ERP data access within the authenticated server environment and existing administrator authorization model.

## Delivery sequence

1. Shared Excel engine, admin authorization, import batch/audit foundation, and master-data templates.
2. Customers, suppliers, products/services and warehouses import/export.
3. Quotes, invoices, purchase orders/bills, projects/tasks and stock transfers.
4. Controlled receipts, payments, journals and opening balances.
5. Report exports, large-file handling, error workbooks and regression/security tests.

## Acceptance tests

- Valid workbook preview does not change database rows.
- Invalid required values, duplicate codes/barcodes, unknown references and invalid dates are reported by row and field.
- Re-uploading the same batch cannot duplicate records.
- Failed atomic import leaves no partial financial/stock postings.
- Imported invoices/bills use existing posting functions and cannot bypass accounting/stock checks.
- Export respects all active filters and includes all matching rows across pagination.
- Arabic headers and text render correctly; IDs remain text; dates and amounts are typed correctly.
- Formula-like text exports safely and imported formulas are rejected.
- Non-admin users cannot access templates, previews, imports or exports.
- Financial records remain drafts until explicitly posted through the existing workflow.

## Current implementation status

Partial implementation has started on `feature/aht-erp-core-modules`:
- A dependency-free server-side XLSX reader/writer based on Node.js ZIP/deflate primitives is present in `lib/erp/xlsx-lite.ts`.
- The Customers page has a dedicated template download, XLSX export, import preview, row-level validation and explicit confirmation flow.
- Customer export pages through the full customer table (up to the current 20,000-row safety cap); it does not yet have page filters to mirror.
- Customer import is limited to 1,000 rows and 5 MB, rejects formula cells, macro/external-link files and duplicate email addresses, and relies on database-generated customer codes.

Not yet implemented: Excel controls and module-specific templates for suppliers, products/services, warehouses, sales/purchasing documents, projects, accounting and reports; persistent import-batch audit/idempotency records; comprehensive workbook compatibility tests; and production deployment. The XLSX utility currently reads the first worksheet and supports standard inline/shared-string cell values. Treat this as an initial implementation, not a completed ERP-wide Excel feature.
