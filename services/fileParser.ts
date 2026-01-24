import Papa from 'papaparse';
import { normalizeFrenchHeaders, normalizeFrenchRow } from '@/lib/french-column-mapper';

export interface RawCSVData {
  headers: string[];
  rows: Record<string, string>[];
  preview: Record<string, string>[];
}

export interface ColumnMapping {
  dateColumn: string;
  descriptionColumn: string;
  amountColumn?: string;
  debitColumn?: string;
  creditColumn?: string;
  balanceColumn?: string;
  typeColumn?: string;
  referenceColumn?: string;
  dateFormat: string;
  decimalSeparator: '.' | ',';
}

export interface ParsedTransaction {
  date: string;
  description: string;
  debit?: number;
  credit?: number;
  balance?: number;
  transactionType?: string;
  referenceNumber?: string;
}

/**
 * Parse CSV for French bank accounts (CIC)
 * CSV has headers in the first row
 */
export async function parseCSVFrench(file: File): Promise<RawCSVData> {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      encoding: 'UTF-8',
      complete: (results) => {
        try {
          const rawRows = results.data as Record<string, string>[];

          if (rawRows.length === 0) {
            reject(new Error('CSV file is empty'));
            return;
          }

          // Get headers from the parsed result
          const headers = normalizeFrenchHeaders(results.meta.fields || []);

          // Normalize each row
          const rows = rawRows.map(row => normalizeFrenchRow(row));

          const preview = rows.slice(0, 5);

          resolve({ headers, rows, preview });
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

/**
 * Parse CSV for Canadian bank accounts (Desjardins)
 * CSV has no headers - use column indices as keys
 */
export async function parseCSVCanada(file: File): Promise<RawCSVData> {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: false,
      skipEmptyLines: true,
      encoding: 'UTF-8',
      complete: (results) => {
        try {
          const allRows = results.data as string[][];

          if (allRows.length === 0) {
            reject(new Error('CSV file is empty'));
            return;
          }

          const headers = ['date', 'description', 'expense', 'revenue', 'balance'];

          const rows = allRows.map(row => ({
            date: row[3] || '',
            description: row[5] || '',
            expense: row[7] || '',
            revenue: row[8] || '',
            balance: row[13] || '',
          }));

          const preview = rows.slice(0, 5);

          resolve({ headers, rows, preview });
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

export function applyColumnMapping(
  rows: Record<string, string>[],
  mapping: ColumnMapping,
): ParsedTransaction[] {
  return rows.map((row) => {
    // Helper: get value by column name or index (if numeric string like '3')
    const getValue = (col: string | undefined): string => {
      if (!col) return '';
      // If column name is numeric, access by index position
      if (/^\d+$/.test(col)) {
        const keys = Object.keys(row);
        const index = parseInt(col, 10);
        return row[keys[index]] || '';
      }
      return row[col] || '';
    };

    console.log(mapping, 'MAPPING')

    const transaction: ParsedTransaction = {
      date: parseDate(getValue(mapping.dateColumn), mapping.dateFormat),
      description: normalizeDescription(getValue(mapping.descriptionColumn)),
    };

    // Store debit and credit separately if available
    if (mapping.debitColumn) {
      const debit = parseAmount(getValue(mapping.debitColumn), mapping.decimalSeparator);
      if (debit > 0) {
        transaction.debit = debit;
      }
    }

    if (mapping.creditColumn) {
      const credit = parseAmount(getValue(mapping.creditColumn), mapping.decimalSeparator);
      if (credit > 0) {
        transaction.credit = credit;
      }
    }

    // If there's an amount column (for banks that combine debit/credit)
    if (mapping.amountColumn) {
      const amount = parseAmount(getValue(mapping.amountColumn), mapping.decimalSeparator);
      if (amount < 0) {
        transaction.debit = Math.abs(amount);
      } else if (amount > 0) {
        transaction.credit = amount;
      }
    }

    if (mapping.balanceColumn) {
      transaction.balance = parseAmount(getValue(mapping.balanceColumn), mapping.decimalSeparator);
    }

    if (mapping.typeColumn) {
      transaction.transactionType = getValue(mapping.typeColumn)?.trim();
    }

    if (mapping.referenceColumn) {
      transaction.referenceNumber = getValue(mapping.referenceColumn)?.trim();
    }

    return transaction;
  });
}

function normalizeDescription(value: string | undefined): string {
  if (!value) return '';

  return value
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/\u00A0/g, ' ');
}

function parseAmount(value: string | undefined, decimalSeparator: '.' | ','): number {
  if (!value) return 0;

  let cleaned = value.replace(/[^\d.,-]/g, '');

  if (decimalSeparator === ',') {
    cleaned = cleaned.replace(/\./g, '').replace(',', '.');
  } else {
    cleaned = cleaned.replace(/,/g, '');
  }

  return parseFloat(cleaned) || 0;
}

function parseDate(value: string, format: string): string {
  if (!value) return new Date().toISOString().split('T')[0];

  const cleaned = value.trim();

  // Already in ISO format
  if (cleaned.match(/^\d{4}-\d{2}-\d{2}$/)) {
    return cleaned;
  }

  const parts = cleaned.split(/[-/]/);

  // Need at least 3 parts for a valid date
  if (parts.length < 3) {
    console.warn(`Invalid date format: ${cleaned}, parts: ${parts.length}`);
    return new Date().toISOString().split('T')[0];
  }

  let year: string, month: string, day: string;

  // Check format and parse accordingly
  if (format.startsWith('YYYY')) {
    // YYYY/MM/DD or YYYY-MM-DD
    year = parts[0];
    month = parts[1];
    day = parts[2];
  } else if (format.startsWith('DD')) {
    // DD/MM/YYYY or DD-MM-YYYY
    day = parts[0];
    month = parts[1];
    year = parts[2];
  } else if (format.startsWith('MM')) {
    // MM/DD/YYYY or MM-DD-YYYY
    month = parts[0];
    day = parts[1];
    year = parts[2];
  } else {
    // Fallback: try to detect format from values
    // If first part is 4 digits, assume YYYY first
    if (parts[0].length === 4) {
      year = parts[0];
      month = parts[1];
      day = parts[2];
    } else {
      // Assume DD/MM/YYYY (European)
      day = parts[0];
      month = parts[1];
      year = parts[2];
    }
  }

  // Validate and format
  year = year || new Date().getFullYear().toString();
  month = (month || '01').padStart(2, '0');
  day = (day || '01').padStart(2, '0');

  // Validate month is 01-12 and day is 01-31
  const monthNum = parseInt(month, 10);
  const dayNum = parseInt(day, 10);

  if (monthNum > 12 || monthNum < 1 || dayNum > 31 || dayNum < 1) {
    console.warn(`Invalid date values - day: ${day}, month: ${month}, year: ${year}, original: ${cleaned}, format: ${format}`);
    // Try swapping day and month if month > 12
    if (monthNum > 12 && dayNum <= 12) {
      [month, day] = [day, month];
    }
  }

  return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
}

export function validateTransactions(transactions: ParsedTransaction[]): boolean {
  return transactions.every(
    (t) =>
      t.date &&
      t.description &&
      ((t.debit !== undefined && t.debit > 0) || 
       (t.credit !== undefined && t.credit > 0))
  );
}
