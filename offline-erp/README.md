# AHT Offline ERP (PHP / Laravel)

A local, on-premises ERP intended to run on one server inside the customer's LAN. Workstations connect through a browser; the application and PostgreSQL database remain on the local network.

## Current implementation status

- [x] Dedicated implementation branch: `offline/php-laravel`
- [x] Laravel 12 project foundation and PostgreSQL connection configuration
- [x] Arabic-first locale and Cairo timezone defaults
- [x] Local session storage configuration
- [ ] Authentication screens and user administration
- [ ] ERP schema and business modules
- [ ] Accounting posting engine and stock ledger
- [ ] LAN installer, backup/restore, and operational hardening

This is an active development branch, not a production-ready release.

## Requirements

- PHP 8.3+
- Composer 2
- PostgreSQL 16+
- PHP extensions: `pdo_pgsql`, `mbstring`, `openssl`, `tokenizer`, `xml`, `ctype`, `curl`, `fileinfo`, `json`, `bcmath`

## Local setup

1. Copy `.env.example` to `.env`.
2. Set a strong local PostgreSQL password and create the database/user.
3. Run `composer install`.
4. Run `php artisan key:generate`.
5. Run `php artisan migrate --seed` after the initial migrations and seeders are available.
6. Start the development server with `php artisan serve --host=0.0.0.0 --port=8000`.

For LAN use, configure the host firewall to allow the application port only on the trusted private network. Do not expose the development server directly to the public internet. A production LAN installation will use a managed web server (Nginx or Apache), a fixed local address, and scheduled PostgreSQL backups.

## Design principles

- No remote runtime dependency for core ERP operations.
- PostgreSQL transactions for financial and inventory writes.
- Immutable posted accounting documents; corrections use reversal entries.
- Document numbers generated safely under concurrent LAN usage.
- Balances are derived from posted transactions, not manually edited totals.
- Arabic RTL interface with English technical identifiers in code.
- Every module must have automated tests before being marked complete.

## Branch safety

This project is developed independently from the online Next.js/Supabase ERP. Do not merge this branch into the online application or deploy it to Vercel.