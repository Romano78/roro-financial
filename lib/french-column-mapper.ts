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
