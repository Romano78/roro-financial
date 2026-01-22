-- Booker Database Schema
-- Option 1: Store only parsed transaction data (no file storage)

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- ACCOUNTS TABLE
-- Stores bank account information for 3 accounts (CAD, USD, EUR)
-- =====================================================
CREATE TABLE accounts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  currency TEXT NOT NULL CHECK (currency IN ('CAD', 'USD', 'EUR')),
  country TEXT NOT NULL,
  balance DECIMAL(15, 2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- CATEGORIES TABLE
-- Transaction categories for organizing expenses/income
-- =====================================================
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  color TEXT NOT NULL DEFAULT '#6366f1',
  icon TEXT,
  type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- TRANSACTIONS TABLE
-- All financial transactions from bank statements
-- Stores all data from CSV: date, description, amount, balance, etc.
-- =====================================================
CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  
  -- Core transaction data
  date DATE NOT NULL,
  description TEXT NOT NULL,
  amount DECIMAL(15, 2) NOT NULL,
  currency TEXT NOT NULL CHECK (currency IN ('CAD', 'USD', 'EUR')),
  
  -- Additional data from bank statements
  balance DECIMAL(15, 2),
  transaction_type TEXT,
  reference_number TEXT,
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- UPLOADED_FILES TABLE
-- Track CSV uploads (metadata only, no actual file storage)
-- =====================================================
CREATE TABLE uploaded_files (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_type TEXT NOT NULL DEFAULT 'csv',
  status TEXT NOT NULL CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  error_message TEXT,
  transactions_count INTEGER DEFAULT 0,
  uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  processed_at TIMESTAMP WITH TIME ZONE
);

-- =====================================================
-- ACCOUNT_COLUMN_MAPPINGS TABLE
-- Save column mapping per account for future uploads
-- Stores which CSV column maps to which transaction field
-- =====================================================
CREATE TABLE account_column_mappings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  
  -- Column mappings (stores column name or index from CSV)
  date_column TEXT NOT NULL,
  description_column TEXT NOT NULL,
  amount_column TEXT,
  debit_column TEXT,
  credit_column TEXT,
  balance_column TEXT,
  type_column TEXT,
  reference_column TEXT,
  
  -- CSV format settings
  date_format TEXT DEFAULT 'YYYY/MM/DD',
  decimal_separator TEXT DEFAULT '.',
  has_header_row BOOLEAN DEFAULT TRUE,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Only one mapping per account
  UNIQUE(account_id)
);

-- =====================================================
-- INDEXES for better query performance
-- =====================================================
CREATE INDEX idx_transactions_account_id ON transactions(account_id);
CREATE INDEX idx_transactions_category_id ON transactions(category_id);
CREATE INDEX idx_transactions_date ON transactions(date DESC);
CREATE INDEX idx_uploaded_files_account_id ON uploaded_files(account_id);
CREATE INDEX idx_account_column_mappings_account_id ON account_column_mappings(account_id);

-- =====================================================
-- UPDATED_AT TRIGGER FUNCTION
-- Automatically update updated_at timestamp
-- =====================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to all tables with updated_at
CREATE TRIGGER update_accounts_updated_at BEFORE UPDATE ON accounts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_categories_updated_at BEFORE UPDATE ON categories
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_transactions_updated_at BEFORE UPDATE ON transactions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_account_column_mappings_updated_at BEFORE UPDATE ON account_column_mappings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- SEED DATA: Default Categories
-- =====================================================
INSERT INTO categories (name, color, icon, type) VALUES
  ('Groceries', '#10b981', '🛒', 'expense'),
  ('Dining & Restaurants', '#f59e0b', '🍽️', 'expense'),
  ('Transportation', '#3b82f6', '🚗', 'expense'),
  ('Utilities', '#8b5cf6', '💡', 'expense'),
  ('Entertainment', '#ec4899', '🎬', 'expense'),
  ('Shopping', '#06b6d4', '🛍️', 'expense'),
  ('Healthcare', '#ef4444', '🏥', 'expense'),
  ('Travel', '#14b8a6', '✈️', 'expense'),
  ('Income', '#22c55e', '💰', 'income'),
  ('Transfers', '#64748b', '🔄', 'expense'),
  ('Other', '#6b7280', '📌', 'expense');
