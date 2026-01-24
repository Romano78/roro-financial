-- Fix NOT NULL constraint issue - debit/credit should be optional
-- Some transactions might only have one side (debit OR credit)

-- Drop NOT NULL constraints - they should be optional
ALTER TABLE transactions 
ALTER COLUMN debit DROP NOT NULL,
ALTER COLUMN credit DROP NOT NULL;

-- Set any existing NULL values to 0 for consistency
UPDATE transactions 
SET debit = 0 
WHERE debit IS NULL;

UPDATE transactions 
SET credit = 0 
WHERE credit IS NULL;
