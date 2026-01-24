-- Fix transaction data that wasn't properly migrated
-- Some transactions have amount field but no debit/credit

-- First, ensure debit/credit columns exist
ALTER TABLE transactions 
ADD COLUMN IF NOT EXISTS debit DECIMAL(15, 2),
ADD COLUMN IF NOT EXISTS credit DECIMAL(15, 2);

-- If amount column still exists, migrate from it
-- Otherwise, set default values
DO $$
BEGIN
    -- Check if amount column exists
    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'transactions' 
        AND column_name = 'amount'
    ) THEN
        -- Migrate from amount to debit/credit
        UPDATE transactions 
        SET 
            debit = CASE WHEN amount < 0 THEN ABS(amount) ELSE 0 END,
            credit = CASE WHEN amount > 0 THEN amount ELSE 0 END
        WHERE debit IS NULL OR credit IS NULL;
        
        -- Drop the amount column after migration
        ALTER TABLE transactions DROP COLUMN IF EXISTS amount;
    ELSE
        -- No amount column, set default values
        UPDATE transactions 
        SET 
            debit = COALESCE(debit, 0),
            credit = COALESCE(credit, 0)
        WHERE debit IS NULL OR credit IS NULL;
    END IF;
END $$;

-- Ensure all transactions have valid debit/credit values
UPDATE transactions 
SET 
    debit = COALESCE(debit, 0),
    credit = COALESCE(credit, 0)
WHERE debit IS NULL OR credit IS NULL OR debit = 0 AND credit = 0;

-- Add comments for clarity
COMMENT ON COLUMN transactions.debit IS 'Expense amount (always positive, 0 if no expense)';
COMMENT ON COLUMN transactions.credit IS 'Income amount (always positive, 0 if no income)';
