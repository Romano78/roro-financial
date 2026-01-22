import Papa from 'papaparse';

export interface ParsedTransaction {
  date: string;
  description: string;
  amount: number;
  currency: string;
}

export async function parseCSV(file: File): Promise<ParsedTransaction[]> {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        try {
          const transactions = results.data.map((row: any) => ({
            date: row.date || row.Date || row.DATE,
            description: row.description || row.Description || row.DESCRIPTION,
            amount: parseFloat(row.amount || row.Amount || row.AMOUNT),
            currency: row.currency || row.Currency || 'USD',
          }));
          resolve(transactions);
        } catch (error) {
          reject(error);
        }
      },
      error: (error) => {
        reject(error);
      },
    });
  });
}

export function validateTransactions(transactions: ParsedTransaction[]): boolean {
  return transactions.every(
    (t) =>
      t.date &&
      t.description &&
      typeof t.amount === 'number' &&
      !isNaN(t.amount) &&
      t.currency
  );
}
