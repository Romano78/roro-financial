import Papa from 'papaparse';
import { Currency } from '@/types/account';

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
  amount: number;
  balance?: number;
  transactionType?: string;
  referenceNumber?: string;
}

export async function parseCSVRaw(file: File): Promise<RawCSVData> {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        try {
          const headers = results.meta.fields || [];
          const rows = results.data as Record<string, string>[];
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
  currency: Currency
): ParsedTransaction[] {
  return rows.map((row) => {
    let amount = 0;
    
    if (mapping.amountColumn) {
      amount = parseAmount(row[mapping.amountColumn], mapping.decimalSeparator);
    } else if (mapping.debitColumn && mapping.creditColumn) {
      const debit = parseAmount(row[mapping.debitColumn], mapping.decimalSeparator);
      const credit = parseAmount(row[mapping.creditColumn], mapping.decimalSeparator);
      amount = credit - debit;
    }
    
    const transaction: ParsedTransaction = {
      date: parseDate(row[mapping.dateColumn], mapping.dateFormat),
      description: row[mapping.descriptionColumn]?.trim() || '',
      amount,
    };
    
    if (mapping.balanceColumn) {
      transaction.balance = parseAmount(row[mapping.balanceColumn], mapping.decimalSeparator);
    }
    
    if (mapping.typeColumn) {
      transaction.transactionType = row[mapping.typeColumn]?.trim();
    }
    
    if (mapping.referenceColumn) {
      transaction.referenceNumber = row[mapping.referenceColumn]?.trim();
    }
    
    return transaction;
  });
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
  
  if (cleaned.match(/^\d{4}-\d{2}-\d{2}$/)) {
    return cleaned;
  }
  
  const parts = cleaned.split(/[-/]/);
  
  if (format.includes('YYYY')) {
    const yearIndex = format.indexOf('YYYY') === 0 ? 0 : 2;
    const monthIndex = format.indexOf('MM');
    const dayIndex = format.indexOf('DD');
    
    const year = parts[yearIndex];
    const month = parts[monthIndex > 2 ? 1 : monthIndex === 0 ? 1 : 0].padStart(2, '0');
    const day = parts[dayIndex > 2 ? 2 : dayIndex === 0 ? 0 : 1].padStart(2, '0');
    
    return `${year}-${month}-${day}`;
  }
  
  return new Date(cleaned).toISOString().split('T')[0];
}

export function validateTransactions(transactions: ParsedTransaction[]): boolean {
  return transactions.every(
    (t) =>
      t.date &&
      t.description &&
      typeof t.amount === 'number' &&
      !isNaN(t.amount)
  );
}
