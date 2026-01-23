-- Enable RLS on all tables
ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE uploaded_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE account_column_mappings ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (single-user MVP)
-- These policies allow all operations without authentication
-- Perfect for personal use where you control access via API keys

-- Accounts policies
CREATE POLICY "Enable all access for accounts"
ON accounts FOR ALL
USING (true)
WITH CHECK (true);

-- Categories policies
CREATE POLICY "Enable all access for categories"
ON categories FOR ALL
USING (true)
WITH CHECK (true);

-- Transactions policies
CREATE POLICY "Enable all access for transactions"
ON transactions FOR ALL
USING (true)
WITH CHECK (true);

-- Uploaded files policies
CREATE POLICY "Enable all access for uploaded_files"
ON uploaded_files FOR ALL
USING (true)
WITH CHECK (true);

-- Account column mappings policies
CREATE POLICY "Enable all access for account_column_mappings"
ON account_column_mappings FOR ALL
USING (true)
WITH CHECK (true);
