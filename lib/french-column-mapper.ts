// Hardcoded mapping for French bank column names (CIC BANQ)
// Maps the actual French column names (with encoding issues) to clean English names

const FRENCH_COLUMN_MAPPINGS: Record<string, string> = {
  // Date columns
  'Date': 'Date',
  'Date de valeur': 'Value Date',
  
  // Amount columns (with encoding issues from ISO-8859-1)
  'D�bit': 'Debit',
  'Débit': 'Debit',
  'Cr�dit': 'Credit',
  'Crédit': 'Credit',
  
  // Description columns
  'Libell�': 'Description',
  'Libellé': 'Description',
  'Libelle': 'Description',
  
  // Balance
  'Solde': 'Balance',
};

// Desjardins CSV has no headers - define the structure
// Based on standard Desjardins transaction export format
export const DESJARDINS_HEADERS = [
  'Branch',           // Column 1
  'Account Number',   // Column 2
  'Account Type',     // Column 3
  'Date',             // Column 4
  'Transaction ID',   // Column 5
  'Description',      // Column 6
  'Empty 1',          // Column 7
  'Withdrawals',      // Column 8 (expenses/debits)
  'Deposits',         // Column 9 (income/credits)
  'Empty 2',          // Column 10
  'Empty 3',          // Column 11
  'Empty 4',          // Column 12
  'Empty 5',          // Column 13
  'Balance',          // Column 14
];

export function normalizeFrenchHeaders(headers: string[]): string[] {
  return headers.map(header => {
    const normalized = FRENCH_COLUMN_MAPPINGS[header];
    return normalized || header;
  });
}

export function normalizeFrenchRow(row: Record<string, string>): Record<string, string> {
  const normalized: Record<string, string> = {};
  
  for (const [key, value] of Object.entries(row)) {
    const normalizedKey = FRENCH_COLUMN_MAPPINGS[key] || key;
    normalized[normalizedKey] = value;
  }
  
  return normalized;
}
