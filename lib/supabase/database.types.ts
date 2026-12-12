export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      customer_users: {
        Row: {
          created_at: string
          created_by: string | null
          customer_id: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          customer_id: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          customer_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "customer_users_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_users_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "erp_customer_balances"
            referencedColumns: ["customer_id"]
          },
        ]
      }
      customers: {
        Row: {
          alternate_phone: string | null
          company_name: string | null
          created_at: string
          customer_code: string
          customer_type: string
          email: string | null
          full_name: string
          id: string
          notes: string | null
          tax_number: string | null
          address: string | null
          phone: string
          source: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          alternate_phone?: string | null
          company_name?: string | null
          created_at?: string
          customer_code?: string
          customer_type?: string
          email?: string | null
          full_name: string
          id?: string
          notes?: string | null
          tax_number?: string | null
          address?: string | null
          phone: string
          source?: string
          status?: string
          updated_at?: string
        }
        Update: {
          alternate_phone?: string | null
          company_name?: string | null
          created_at?: string
          customer_code?: string
          customer_type?: string
          email?: string | null
          full_name?: string
          id?: string
          notes?: string | null
          tax_number?: string | null
          address?: string | null
          phone?: string
          source?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      erp_accounts: {
        Row: {
          account_code: string
          account_name: string
          account_name_en: string | null
          account_type: string
          created_at: string
          id: string
          is_active: boolean
          is_control: boolean
          normal_balance: string
          parent_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_code: string
          account_name: string
          account_name_en?: string | null
          account_type: string
          created_at?: string
          id?: string
          is_active?: boolean
          is_control?: boolean
          normal_balance: string
          parent_id?: string | null
          updated_at?: string
        }
        Update: {
          account_code?: string
          account_name?: string
          account_name_en?: string | null
          account_type?: string
          created_at?: string
          id?: string
          is_active?: boolean
          is_control?: boolean
          normal_balance?: string
          parent_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "erp_accounts_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "erp_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "erp_accounts_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "erp_income_statement"
            referencedColumns: ["account_id"]
          },
          {
            foreignKeyName: "erp_accounts_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "erp_trial_balance"
            referencedColumns: ["account_id"]
          },
        ]
      }
      erp_cash_transactions: {
        Row: {
          amount: number
          cash_account_id: string
          created_at: string
          created_by: string
          customer_id: string | null
          id: string
          journal_entry_id: string | null
          notes: string | null
          supplier_id: string | null
          transaction_code: string
          transaction_date: string
          transaction_type: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          cash_account_id: string
          created_at?: string
          created_by: string
          customer_id?: string | null
          id?: string
          journal_entry_id?: string | null
          notes?: string | null
          supplier_id?: string | null
          transaction_code?: string
          transaction_date?: string
          transaction_type: string
        }
        Update: {
          amount?: number
          cash_account_id?: string
          created_at?: string
          created_by?: string
          customer_id?: string | null
          id?: string
          journal_entry_id?: string | null
          notes?: string | null
          supplier_id?: string | null
          transaction_code?: string
          transaction_date?: string
          transaction_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "erp_cash_transactions_cash_account_id_fkey"
            columns: ["cash_account_id"]
            isOneToOne: false
            referencedRelation: "erp_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "erp_cash_transactions_cash_account_id_fkey"
            columns: ["cash_account_id"]
            isOneToOne: false
            referencedRelation: "erp_income_statement"
            referencedColumns: ["account_id"]
          },
          {
            foreignKeyName: "erp_cash_transactions_cash_account_id_fkey"
            columns: ["cash_account_id"]
            isOneToOne: false
            referencedRelation: "erp_trial_balance"
            referencedColumns: ["account_id"]
          },
          {
            foreignKeyName: "erp_cash_transactions_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "erp_cash_transactions_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "erp_customer_balances"
            referencedColumns: ["customer_id"]
          },
          {
            foreignKeyName: "erp_cash_transactions_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "erp_journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "erp_cash_transactions_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "erp_supplier_balances"
            referencedColumns: ["supplier_id"]
          },
          {
            foreignKeyName: "erp_cash_transactions_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "erp_suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      erp_journal_entries: {
        Row: {
          created_at: string
          created_by: string
          description: string
          entry_date: string
          id: string
          journal_code: string
          posted_at: string | null
          source_id: string | null
          source_type: string | null
          status: string
          total_credit: number
          total_debit: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          description: string
          entry_date?: string
          id?: string
          journal_code?: string
          posted_at?: string | null
          source_id?: string | null
          source_type?: string | null
          status?: string
          total_credit?: number
          total_debit?: number
        }
        Update: {
          created_at?: string
          created_by?: string
          description?: string
          entry_date?: string
          id?: string
          journal_code?: string
          posted_at?: string | null
          source_id?: string | null
          source_type?: string | null
          status?: string
          total_credit?: number
          total_debit?: number
        }
        Relationships: []
      }
      erp_journal_lines: {
        Row: {
          account_id: string
          credit: number
          debit: number
          description: string | null
          id: string
          journal_entry_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          credit?: number
          debit?: number
          description?: string | null
          id?: string
          journal_entry_id: string
        }
        Update: {
          account_id?: string
          credit?: number
          debit?: number
          description?: string | null
          id?: string
          journal_entry_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "erp_journal_lines_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "erp_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "erp_journal_lines_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "erp_income_statement"
            referencedColumns: ["account_id"]
          },
          {
            foreignKeyName: "erp_journal_lines_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "erp_trial_balance"
            referencedColumns: ["account_id"]
          },
          {
            foreignKeyName: "erp_journal_lines_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "erp_journal_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      erp_product_categories: {
        Row: {
          category_name: string
          created_at: string
          id: string
          is_active: boolean
          parent_id: string | null
        }
        ComputedFields: never
        Insert: {
          category_name: string
          created_at?: string
          id?: string
          is_active?: boolean
          parent_id?: string | null
        }
        Update: {
          category_name?: string
          created_at?: string
          id?: string
          is_active?: boolean
          parent_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "erp_product_categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "erp_product_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      erp_products: {
        Row: {
          barcode: string | null
          category_id: string | null
          cost_price: number
          created_at: string
          id: string
          is_active: boolean
          is_taxable: boolean
          notes: string | null
          product_code: string
          product_name: string
          product_type: string
          reorder_level: number
          sale_price: number
          tax_rate: number
          unit_name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          barcode?: string | null
          category_id?: string | null
          cost_price?: number
          created_at?: string
          id?: string
          is_active?: boolean
          is_taxable?: boolean
          notes?: string | null
          product_code?: string
          product_name: string
          product_type?: string
          reorder_level?: number
          sale_price?: number
          tax_rate?: number
          unit_name?: string
          updated_at?: string
        }
        Update: {
          barcode?: string | null
          category_id?: string | null
          cost_price?: number
          created_at?: string
          id?: string
          is_active?: boolean
          is_taxable?: boolean
          notes?: string | null
          product_code?: string
          product_name?: string
          product_type?: string
          reorder_level?: number
          sale_price?: number
          tax_rate?: number
          unit_name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "erp_products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "erp_product_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      erp_purchase_bill_items: {
        Row: {
          bill_id: string
          description: string
          id: string
          line_subtotal: number
          line_tax: number
          line_total: number
          product_id: string
          quantity: number
          tax_rate: number
          unit_cost: number
        }
        ComputedFields: never
        Insert: {
          bill_id: string
          description: string
          id?: string
          line_subtotal: number
          line_tax: number
          line_total: number
          product_id: string
          quantity: number
          tax_rate?: number
          unit_cost: number
        }
        Update: {
          bill_id?: string
          description?: string
          id?: string
          line_subtotal?: number
          line_tax?: number
          line_total?: number
          product_id?: string
          quantity?: number
          tax_rate?: number
          unit_cost?: number
        }
        Relationships: [
          {
            foreignKeyName: "erp_purchase_bill_items_bill_id_fkey"
            columns: ["bill_id"]
            isOneToOne: false
            referencedRelation: "erp_purchase_bills"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "erp_purchase_bill_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "erp_products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "erp_purchase_bill_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "erp_stock_balances"
            referencedColumns: ["product_id"]
          },
        ]
      }
      erp_purchase_bills: {
        Row: {
          bill_code: string
          bill_date: string
          created_at: string
          created_by: string
          due_date: string | null
          id: string
          project_id: string | null
          journal_entry_id: string | null
          notes: string | null
          posted_at: string | null
          status: string
          subtotal: number
          supplier_id: string
          supplier_invoice_number: string | null
          tax_total: number
          total: number
          warehouse_id: string
        }
        ComputedFields: never
        Insert: {
          bill_code?: string
          bill_date?: string
          created_at?: string
          created_by: string
          due_date?: string | null
          id?: string
          project_id?: string | null
          journal_entry_id?: string | null
          notes?: string | null
          posted_at?: string | null
          status?: string
          subtotal?: number
          supplier_id: string
          supplier_invoice_number?: string | null
          tax_total?: number
          total?: number
          warehouse_id: string
        }
        Update: {
          bill_code?: string
          bill_date?: string
          created_at?: string
          created_by?: string
          due_date?: string | null
          id?: string
          project_id?: string | null
          journal_entry_id?: string | null
          notes?: string | null
          posted_at?: string | null
          status?: string
          subtotal?: number
          supplier_id?: string
          supplier_invoice_number?: string | null
          tax_total?: number
          total?: number
          warehouse_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "erp_purchase_bills_project_id_fkey",
            columns: ["project_id"],
            isOneToOne: false,
            referencedRelation: "projects",
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "erp_purchase_bills_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "erp_journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "erp_purchase_bills_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "erp_supplier_balances"
            referencedColumns: ["supplier_id"]
          },
          {
            foreignKeyName: "erp_purchase_bills_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "erp_suppliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "erp_purchase_bills_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "erp_stock_balances"
            referencedColumns: ["warehouse_id"]
          },
          {
            foreignKeyName: "erp_purchase_bills_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "erp_warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      erp_purchase_order_items: {
        Row: {
          description: string
          id: string
          order_id: string
          product_id: string
          quantity: number
          received_quantity: number
          tax_rate: number
          unit_cost: number
        }
        ComputedFields: never
        Insert: {
          description: string
          id?: string
          order_id: string
          product_id: string
          quantity: number
          received_quantity?: number
          tax_rate?: number
          unit_cost: number
        }
        Update: {
          description?: string
          id?: string
          order_id?: string
          product_id?: string
          quantity?: number
          received_quantity?: number
          tax_rate?: number
          unit_cost?: number
        }
        Relationships: [
          {
            foreignKeyName: "erp_purchase_order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "erp_purchase_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "erp_purchase_order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "erp_products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "erp_purchase_order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "erp_stock_balances"
            referencedColumns: ["product_id"]
          },
        ]
      }
      erp_purchase_orders: {
        Row: {
          created_at: string
          created_by: string
          expected_date: string | null
          id: string
          notes: string | null
          order_code: string
          order_date: string
          status: string
          subtotal: number
          supplier_id: string
          tax_total: number
          total: number
          warehouse_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          expected_date?: string | null
          id?: string
          notes?: string | null
          order_code?: string
          order_date?: string
          status?: string
          subtotal?: number
          supplier_id: string
          tax_total?: number
          total?: number
          warehouse_id: string
        }
        Update: {
          created_at?: string
          created_by?: string
          expected_date?: string | null
          id?: string
          notes?: string | null
          order_code?: string
          order_date?: string
          status?: string
          subtotal?: number
          supplier_id?: string
          tax_total?: number
          total?: number
          warehouse_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "erp_purchase_orders_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "erp_supplier_balances"
            referencedColumns: ["supplier_id"]
          },
          {
            foreignKeyName: "erp_purchase_orders_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "erp_suppliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "erp_purchase_orders_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "erp_stock_balances"
            referencedColumns: ["warehouse_id"]
          },
          {
            foreignKeyName: "erp_purchase_orders_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "erp_warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      erp_sales_invoice_items: {
        Row: {
          cost_price: number
          description: string
          id: string
          invoice_id: string
          line_subtotal: number
          line_tax: number
          line_total: number
          product_id: string
          quantity: number
          tax_rate: number
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          cost_price?: number
          description: string
          id?: string
          invoice_id: string
          line_subtotal: number
          line_tax: number
          line_total: number
          product_id: string
          quantity: number
          tax_rate?: number
          unit_price: number
        }
        Update: {
          cost_price?: number
          description?: string
          id?: string
          invoice_id?: string
          line_subtotal?: number
          line_tax?: number
          line_total?: number
          product_id?: string
          quantity?: number
          tax_rate?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "erp_sales_invoice_items_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "erp_sales_invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "erp_sales_invoice_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "erp_products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "erp_sales_invoice_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "erp_stock_balances"
            referencedColumns: ["product_id"]
          },
        ]
      }
      erp_sales_invoices: {
        Row: {
          cost_total: number
          created_at: string
          created_by: string
          customer_id: string
          due_date: string | null
          id: string
          project_id: string | null
          invoice_code: string
          invoice_date: string
          journal_entry_id: string | null
          notes: string | null
          posted_at: string | null
          status: string
          subtotal: number
          tax_total: number
          total: number
          warehouse_id: string
        }
        ComputedFields: never
        Insert: {
          cost_total?: number
          created_at?: string
          created_by: string
          customer_id: string
          due_date?: string | null
          id?: string
          project_id?: string | null
          invoice_code?: string
          invoice_date?: string
          journal_entry_id?: string | null
          notes?: string | null
          posted_at?: string | null
          status?: string
          subtotal?: number
          tax_total?: number
          total?: number
          warehouse_id: string
        }
        Update: {
          cost_total?: number
          created_at?: string
          created_by?: string
          customer_id?: string
          due_date?: string | null
          id?: string
          project_id?: string | null
          invoice_code?: string
          invoice_date?: string
          journal_entry_id?: string | null
          notes?: string | null
          posted_at?: string | null
          status?: string
          subtotal?: number
          tax_total?: number
          total?: number
          warehouse_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "erp_sales_invoices_project_id_fkey",
            columns: ["project_id"],
            isOneToOne: false,
            referencedRelation: "projects",
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "erp_sales_invoices_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "erp_sales_invoices_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "erp_customer_balances"
            referencedColumns: ["customer_id"]
          },
          {
            foreignKeyName: "erp_sales_invoices_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "erp_journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "erp_sales_invoices_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "erp_stock_balances"
            referencedColumns: ["warehouse_id"]
          },
          {
            foreignKeyName: "erp_sales_invoices_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "erp_warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      erp_sales_quote_items: {
        Row: {
          description: string
          id: string
          line_total: number
          product_id: string
          quantity: number
          quote_id: string
          tax_rate: number
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          description: string
          id?: string
          line_total: number
          product_id: string
          quantity: number
          quote_id: string
          tax_rate?: number
          unit_price: number
        }
        Update: {
          description?: string
          id?: string
          line_total?: number
          product_id?: string
          quantity?: number
          quote_id?: string
          tax_rate?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "erp_sales_quote_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "erp_products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "erp_sales_quote_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "erp_stock_balances"
            referencedColumns: ["product_id"]
          },
          {
            foreignKeyName: "erp_sales_quote_items_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "erp_sales_quotes"
            referencedColumns: ["id"]
          },
        ]
      }
      erp_sales_quotes: {
        Row: {
          created_at: string
          created_by: string
          customer_id: string
          id: string
          notes: string | null
          quote_code: string
          quote_date: string
          status: string
          subtotal: number
          tax_total: number
          total: number
          valid_until: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          customer_id: string
          id?: string
          notes?: string | null
          quote_code?: string
          quote_date?: string
          status?: string
          subtotal?: number
          tax_total?: number
          total?: number
          valid_until?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string
          customer_id?: string
          id?: string
          notes?: string | null
          quote_code?: string
          quote_date?: string
          status?: string
          subtotal?: number
          tax_total?: number
          total?: number
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "erp_sales_quotes_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "erp_sales_quotes_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "erp_customer_balances"
            referencedColumns: ["customer_id"]
          },
        ]
      }
      erp_stock_movements: {
        Row: {
          created_by: string
          id: string
          movement_date: string
          movement_type: string
          notes: string | null
          product_id: string
          quantity_in: number
          quantity_out: number
          reference_id: string
          reference_type: string
          unit_cost: number
          warehouse_id: string
        }
        ComputedFields: never
        Insert: {
          created_by: string
          id?: string
          movement_date?: string
          movement_type: string
          notes?: string | null
          product_id: string
          quantity_in?: number
          quantity_out?: number
          reference_id: string
          reference_type: string
          unit_cost?: number
          warehouse_id: string
        }
        Update: {
          created_by?: string
          id?: string
          movement_date?: string
          movement_type?: string
          notes?: string | null
          product_id?: string
          quantity_in?: number
          quantity_out?: number
          reference_id?: string
          reference_type?: string
          unit_cost?: number
          warehouse_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "erp_stock_movements_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "erp_products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "erp_stock_movements_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "erp_stock_balances"
            referencedColumns: ["product_id"]
          },
          {
            foreignKeyName: "erp_stock_movements_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "erp_stock_balances"
            referencedColumns: ["warehouse_id"]
          },
          {
            foreignKeyName: "erp_stock_movements_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "erp_warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      erp_stock_transfer_items: {
        Row: {
          id: string
          product_id: string
          quantity: number
          transfer_id: string
          unit_cost: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          product_id: string
          quantity: number
          transfer_id: string
          unit_cost?: number
        }
        Update: {
          id?: string
          product_id?: string
          quantity?: number
          transfer_id?: string
          unit_cost?: number
        }
        Relationships: [
          {
            foreignKeyName: "erp_stock_transfer_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "erp_products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "erp_stock_transfer_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "erp_stock_balances"
            referencedColumns: ["product_id"]
          },
          {
            foreignKeyName: "erp_stock_transfer_items_transfer_id_fkey"
            columns: ["transfer_id"]
            isOneToOne: false
            referencedRelation: "erp_stock_transfers"
            referencedColumns: ["id"]
          },
        ]
      }
      erp_stock_transfers: {
        Row: {
          created_at: string
          created_by: string
          destination_warehouse_id: string
          id: string
          notes: string | null
          source_warehouse_id: string
          status: string
          transfer_code: string
          transfer_date: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          destination_warehouse_id: string
          id?: string
          notes?: string | null
          source_warehouse_id: string
          status?: string
          transfer_code?: string
          transfer_date?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          destination_warehouse_id?: string
          id?: string
          notes?: string | null
          source_warehouse_id?: string
          status?: string
          transfer_code?: string
          transfer_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "erp_stock_transfers_destination_warehouse_id_fkey"
            columns: ["destination_warehouse_id"]
            isOneToOne: false
            referencedRelation: "erp_stock_balances"
            referencedColumns: ["warehouse_id"]
          },
          {
            foreignKeyName: "erp_stock_transfers_destination_warehouse_id_fkey"
            columns: ["destination_warehouse_id"]
            isOneToOne: false
            referencedRelation: "erp_warehouses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "erp_stock_transfers_source_warehouse_id_fkey"
            columns: ["source_warehouse_id"]
            isOneToOne: false
            referencedRelation: "erp_stock_balances"
            referencedColumns: ["warehouse_id"]
          },
          {
            foreignKeyName: "erp_stock_transfers_source_warehouse_id_fkey"
            columns: ["source_warehouse_id"]
            isOneToOne: false
            referencedRelation: "erp_warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      erp_suppliers: {
        Row: {
          address: string | null
          company_name: string | null
          created_at: string
          email: string | null
          id: string
          is_active: boolean
          notes: string | null
          opening_balance: number
          phone: string | null
          supplier_code: string
          supplier_name: string
          tax_number: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          company_name?: string | null
          created_at?: string
          email?: string | null
          id?: string
          is_active?: boolean
          notes?: string | null
          opening_balance?: number
          phone?: string | null
          supplier_code?: string
          supplier_name: string
          tax_number?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          company_name?: string | null
          created_at?: string
          email?: string | null
          id?: string
          is_active?: boolean
          notes?: string | null
          opening_balance?: number
          phone?: string | null
          supplier_code?: string
          supplier_name?: string
          tax_number?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      erp_warehouses: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          location: string | null
          manager_name: string | null
          warehouse_code: string
          warehouse_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          location?: string | null
          manager_name?: string | null
          warehouse_code?: string
          warehouse_name: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          location?: string | null
          manager_name?: string | null
          warehouse_code?: string
          warehouse_name?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string | null
          employee_code: string | null
          full_name: string | null
          id: string
          phone: string | null
          role: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          employee_code?: string | null
          full_name?: string | null
          id: string
          phone?: string | null
          role?: string
          status?: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          employee_code?: string | null
          full_name?: string | null
          id?: string
          phone?: string | null
          role?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      project_files: {
        Row: {
          created_at: string
          customer_visible: boolean
          file_name: string
          id: string
          mime_type: string | null
          project_id: string
          size_bytes: number | null
          storage_path: string
          uploaded_by: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_visible?: boolean
          file_name: string
          id?: string
          mime_type?: string | null
          project_id: string
          size_bytes?: number | null
          storage_path: string
          uploaded_by: string
        }
        Update: {
          created_at?: string
          customer_visible?: boolean
          file_name?: string
          id?: string
          mime_type?: string | null
          project_id?: string
          size_bytes?: number | null
          storage_path?: string
          uploaded_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_files_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_files_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      project_stages: {
        Row: {
          completed_at: string | null
          created_at: string
          customer_visible: boolean
          description: string | null
          due_date: string | null
          id: string
          name: string
          progress_percent: number
          project_id: string
          sort_order: number
          start_date: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          customer_visible?: boolean
          description?: string | null
          due_date?: string | null
          id?: string
          name: string
          progress_percent?: number
          project_id: string
          sort_order?: number
          start_date?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          customer_visible?: boolean
          description?: string | null
          due_date?: string | null
          id?: string
          name?: string
          progress_percent?: number
          project_id?: string
          sort_order?: number
          start_date?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_stages_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_tasks: {
        Row: {
          assigned_to: string | null
          completed_at: string | null
          created_at: string
          created_by: string
          customer_visible: boolean
          description: string | null
          due_date: string | null
          id: string
          priority: string
          project_id: string
          stage_id: string | null
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          completed_at?: string | null
          created_at?: string
          created_by: string
          customer_visible?: boolean
          description?: string | null
          due_date?: string | null
          id?: string
          priority?: string
          project_id: string
          stage_id?: string | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          completed_at?: string | null
          created_at?: string
          created_by?: string
          customer_visible?: boolean
          description?: string | null
          due_date?: string | null
          id?: string
          priority?: string
          project_id?: string
          stage_id?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_tasks_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_tasks_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_tasks_stage_id_fkey"
            columns: ["stage_id"]
            isOneToOne: false
            referencedRelation: "project_stages"
            referencedColumns: ["id"]
          },
        ]
      }
      project_team: {
        Row: {
          assigned_by: string
          created_at: string
          id: string
          project_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_by: string
          created_at?: string
          id?: string
          project_id: string
          user_id: string
        }
        Update: {
          assigned_by?: string
          created_at?: string
          id?: string
          project_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_team_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_team_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      project_updates: {
        Row: {
          author_id: string
          body: string
          created_at: string
          customer_visible: boolean
          id: string
          project_id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          body: string
          created_at?: string
          customer_visible?: boolean
          id?: string
          project_id: string
          title: string
        }
        Update: {
          author_id?: string
          body?: string
          created_at?: string
          customer_visible?: boolean
          id?: string
          project_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_updates_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_updates_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          completed_at: string | null
          created_at: string
          created_by: string
          customer_id: string
          description: string | null
          due_date: string | null
          id: string
          name: string
          progress_percent: number
          project_code: string
          start_date: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          created_by: string
          customer_id: string
          description?: string | null
          due_date?: string | null
          id?: string
          name: string
          progress_percent?: number
          project_code?: string
          start_date?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          created_by?: string
          customer_id?: string
          description?: string | null
          due_date?: string | null
          id?: string
          name?: string
          progress_percent?: number
          project_code?: string
          start_date?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "projects_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "erp_customer_balances"
            referencedColumns: ["customer_id"]
          },
        ]
      }
      service_requests: {
        Row: {
          admin_notes: string | null
          company: string | null
          created_at: string
          customer_id: string | null
          email: string
          full_name: string
          id: string
          last_contacted_at: string | null
          message: string
          phone: string
          request_code: string
          service_type: string
          source: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          company?: string | null
          created_at?: string
          customer_id?: string | null
          email: string
          full_name: string
          id?: string
          last_contacted_at?: string | null
          message: string
          phone: string
          request_code?: string
          service_type: string
          source?: string
          status?: string
          updated_at?: string
        }
        Update: {
          admin_notes?: string | null
          company?: string | null
          created_at?: string
          customer_id?: string | null
          email?: string
          full_name?: string
          id?: string
          last_contacted_at?: string | null
          message?: string
          phone?: string
          request_code?: string
          service_type?: string
          source?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_requests_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_requests_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "erp_customer_balances"
            referencedColumns: ["customer_id"]
          },
        ]
      }
      software_projects: {
        Row: {
          actual_cost: number
          budget: number | null
          category: string
          completed_at: string | null
          cover_image_url: string | null
          created_at: string
          created_by: string
          customer_id: string | null
          description: string | null
          gallery_urls: string[]
          id: string
          is_published: boolean
          name: string
          progress_percent: number
          project_code: string
          project_kind: string
          slug: string
          sort_order: number
          start_date: string | null
          status: string
          summary: string
          target_date: string | null
          tech_stack: string[]
          updated_at: string
        }
        Insert: {
          actual_cost?: number
          budget?: number | null
          category?: string
          completed_at?: string | null
          cover_image_url?: string | null
          created_at?: string
          created_by: string
          customer_id?: string | null
          description?: string | null
          gallery_urls?: string[]
          id?: string
          is_published?: boolean
          name: string
          progress_percent?: number
          project_code?: string
          project_kind: string
          slug: string
          sort_order?: number
          start_date?: string | null
          status?: string
          summary: string
          target_date?: string | null
          tech_stack?: string[]
          updated_at?: string
        }
        Update: {
          actual_cost?: number
          budget?: number | null
          category?: string
          completed_at?: string | null
          cover_image_url?: string | null
          created_at?: string
          created_by?: string
          customer_id?: string | null
          description?: string | null
          gallery_urls?: string[]
          id?: string
          is_published?: boolean
          name?: string
          progress_percent?: number
          project_code?: string
          project_kind?: string
          slug?: string
          sort_order?: number
          start_date?: string | null
          status?: string
          summary?: string
          target_date?: string | null
          tech_stack?: string[]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "software_projects_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          }
        ]
      }
      software_project_tasks: {
        Row: {
          actual_hours: number
          assigned_to: string | null
          completed_at: string | null
          created_at: string
          created_by: string
          description: string | null
          due_date: string | null
          estimated_hours: number | null
          id: string
          priority: string
          project_id: string
          status: string
          task_type: string
          title: string
          updated_at: string
        }
        Insert: {
          actual_hours?: number
          assigned_to?: string | null
          completed_at?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          due_date?: string | null
          estimated_hours?: number | null
          id?: string
          priority?: string
          project_id: string
          status?: string
          task_type?: string
          title: string
          updated_at?: string
        }
        Update: {
          actual_hours?: number
          assigned_to?: string | null
          completed_at?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          due_date?: string | null
          estimated_hours?: number | null
          id?: string
          priority?: string
          project_id?: string
          status?: string
          task_type?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "software_project_tasks_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "software_projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "software_project_tasks_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
    }
    Views: {
      software_projects_public: {
        Row: {
          category: string
          cover_image_url: string | null
          description: string | null
          id: string
          name: string
          project_kind: string
          slug: string
          status: string
          summary: string
          tech_stack: string[]
        }
        ComputedFields: never
        Relationships: []
      }
      erp_customer_balances: {
        Row: {
          company_name: string | null
          customer_code: string | null
          customer_id: string | null
          full_name: string | null
          outstanding_balance: number | null
          total_receipts: number | null
          total_sales: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      erp_income_statement: {
        Row: {
          account_code: string | null
          account_id: string | null
          account_name: string | null
          account_type: string | null
          amount: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      erp_stock_balances: {
        Row: {
          product_code: string | null
          product_id: string | null
          product_name: string | null
          quantity_on_hand: number | null
          unit_name: string | null
          warehouse_code: string | null
          warehouse_id: string | null
          warehouse_name: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      erp_supplier_balances: {
        Row: {
          outstanding_balance: number | null
          supplier_code: string | null
          supplier_id: string | null
          supplier_name: string | null
          total_bills: number | null
          total_payments: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      erp_trial_balance: {
        Row: {
          account_code: string | null
          account_id: string | null
          account_name: string | null
          account_type: string | null
          net_debit_balance: number | null
          total_credit: number | null
          total_debit: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      erp_vat_summary: {
        Row: {
          input_vat: number | null
          net_vat: number | null
          output_vat: number | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      admin_delete_user_account: {
        Args: { target_user_id: string }
        Returns: undefined
      }
      admin_update_profile_access: {
        Args: { new_role: string; new_status: string; target_user_id: string }
        Returns: undefined
      }
      erp_convert_purchase_order_to_bill: {
        Args: {
          p_bill_date: string
          p_due_date: string
          p_order_id: string
          p_supplier_invoice_number: string
        }
        Returns: {
          bill_code: string
          bill_id: string
          bill_total: number
          journal_code: string
        }[]
      }
      erp_convert_sales_quote_to_invoice: {
        Args: { p_due_date: string; p_quote_id: string; p_warehouse_id: string }
        Returns: {
          invoice_code: string
          invoice_id: string
          invoice_total: number
          journal_code: string
        }[]
      }
      erp_create_manual_journal: {
        Args: { p_description: string; p_entry_date: string; p_lines: Json }
        Returns: {
          journal_code: string
          journal_id: string
        }[]
      }
      erp_create_purchase_order: {
        Args: {
          p_expected_date: string
          p_items: Json
          p_notes: string
          p_order_date: string
          p_supplier_id: string
          p_warehouse_id: string
        }
        Returns: {
          order_code: string
          order_id: string
          order_total: number
        }[]
      }
      erp_create_sales_quote: {
        Args: {
          p_customer_id: string
          p_items: Json
          p_notes: string
          p_quote_date: string
          p_valid_until: string
        }
        Returns: {
          quote_code: string
          quote_id: string
          quote_total: number
        }[]
      }
      erp_create_stock_transfer: {
        Args: {
          p_destination_warehouse: string
          p_items: Json
          p_notes: string
          p_source_warehouse: string
          p_transfer_date: string
        }
        Returns: {
          transfer_code: string
          transfer_id: string
        }[]
      }
      erp_post_cash_transaction: {
        Args: {
          p_amount: number
          p_cash_account_id: string
          p_date: string
          p_notes: string
          p_party_id: string
          p_type: string
        }
        Returns: {
          journal_code: string
          transaction_code: string
          transaction_id: string
        }[]
      }
      erp_post_purchase_bill: {
        Args: {
          p_bill_date: string
          p_due_date: string
          p_items: Json
          p_notes: string
          p_supplier_id: string
          p_supplier_invoice_number: string
          p_warehouse_id: string
        }
        Returns: {
          bill_code: string
          bill_id: string
          bill_total: number
          journal_code: string
        }[]
      }
      erp_post_sales_invoice: {
        Args: {
          p_customer_id: string
          p_due_date: string
          p_invoice_date: string
          p_items: Json
          p_notes: string
          p_warehouse_id: string
        }
        Returns: {
          invoice_code: string
          invoice_id: string
          invoice_total: number
          journal_code: string
        }[]
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
