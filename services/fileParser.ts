import Papa from 'papaparse';
import { normalizeFrenchHeaders, normalizeFrenchRow, DESJARDINS_HEADERS } from '@/lib/french-column-mapper';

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
      header: false, // Parse without headers first
      skipEmptyLines: true,
      encoding: 'UTF-8',
      complete: (results) => {
        try {
          const allRows = results.data as string[][];
          
          if (allRows.length === 0) {
            reject(new Error('CSV file is empty'));
            return;
          }
          
          // Check if first row looks like headers (contains text, not just numbers/dates)
          const firstRow = allRows[0];
          const hasHeaders = firstRow.some(cell => 
            cell && isNaN(Number(cell)) && !cell.match(/^\d{2,4}[/-]\d{1,2}[/-]\d{1,4}$/)
          );
          
          let headers: string[];
          let dataRows: string[][];
          
          if (hasHeaders) {
            // First row is headers
            headers = normalizeFrenchHeaders(firstRow);
            dataRows = allRows.slice(1);
          } else {
            // No headers - check if it's Desjardins format
            // Desjardins has 14 columns with specific structure
            const isDesjardins = firstRow.length === 14 && 
              firstRow[3]?.match(/^\d{4}\/\d{2}\/\d{2}$/); // Date in column 4 (index 3)
            
            if (isDesjardins) {
              headers = DESJARDINS_HEADERS;
            } else {
              // Generic column indices
              headers = firstRow.map((_, index) => `Column ${index + 1}`);
            }
            dataRows = allRows;
          }
          
          // Convert array rows to objects
          const rows = dataRows.map(row => {
            const obj: Record<string, string> = {};
            headers.forEach((header, index) => {
              obj[header] = row[index] || '';
            });
            return normalizeFrenchRow(obj);
          });
          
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
    let amount = 0;
    
    if (mapping.amountColumn) {
      amount = parseAmount(row[mapping.amountColumn], mapping.decimalSeparator);
    } else if (mapping.debitColumn && mapping.creditColumn) {
      // French/European banking: Crédit = income (+), Débit = expense (-)
      const debit = parseAmount(row[mapping.debitColumn], mapping.decimalSeparator);
      const credit = parseAmount(row[mapping.creditColumn], mapping.decimalSeparator);
      // Credit is positive (income), debit is negative (expense)
      amount = credit - debit;
    }
    
    const transaction: ParsedTransaction = {
      date: parseDate(row[mapping.dateColumn], mapping.dateFormat),
      description: normalizeDescription(row[mapping.descriptionColumn]),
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
