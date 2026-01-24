-- Update transactions table to store debit/credit separately instead of calculated amount
-- This reflects the actual bank data structure

-- Add new columns for debit/credit
ALTER TABLE transactions 
ADD COLUMN IF NOT EXISTS debit DECIMAL(15, 2),
ADD COLUMN IF NOT EXISTS credit DECIMAL(15, 2);

-- Update existing records: move amount to appropriate debit/credit column
UPDATE transactions 
SET 
  debit = CASE WHEN amount < 0 THEN ABS(amount) ELSE NULL END,
  credit = CASE WHEN amount > 0 THEN amount ELSE NULL END
WHERE debit IS NULL AND credit IS NULL;

-- Make debit/credit NOT NULL (at least one should have a value)
-- Note: We can't enforce this strictly since some transactions might have both zero
ALTER TABLE transactions 
ALTER COLUMN debit SET NOT NULL,
ALTER COLUMN credit SET NOT NULL;

-- Set default values for any NULL records
UPDATE transactions 
SET debit = 0, credit = 0 
WHERE debit IS NULL OR credit IS NULL;

-- Drop the old amount column (we'll calculate it when needed)
ALTER TABLE transactions DROP COLUMN IF EXISTS amount;

-- Add comment explaining the structure
COMMENT ON COLUMN transactions.debit IS 'Expense amount (always positive)';
COMMENT ON COLUMN transactions.credit IS 'Income amount (always positive)';
COMMENT ON COLUMN transactions.balance IS 'Running balance after transaction (Sold/Solde)';
COMMENT ON COLUMN transactions.transaction_type IS 'Transaction type from bank statement';
