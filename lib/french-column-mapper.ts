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
// Based on actual Desjardins transaction export format (14 columns)
export const DESJARDINS_HEADERS = [
  'Bank',             // Column 0 (disregard)
  'Account Number',   // Column 1 (disregard)
  'Account Type',     // Column 2 (disregard)
  'Date',             // Column 3 (YYYY/MM/DD)
  'Transaction ID',   // Column 4 (disregard)
  'Description',      // Column 5
  'Empty1',           // Column 6 (disregard)
  'Amount',           // Column 7 (debit amount)
  'Empty2',           // Column 8 (disregard)
  'Empty3',           // Column 9 (disregard)
  'Empty4',           // Column 10 (disregard)
  'Empty5',           // Column 11 (disregard)
  'Empty6',           // Column 12 (disregard)
  'Balance',          // Column 13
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
