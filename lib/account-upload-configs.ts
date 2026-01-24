import { ColumnMapping } from '@/services/fileParser';

export interface AccountUploadConfig {
  accountName: string;
  fileType: 'csv' | 'pdf';
  hasHeaders?: boolean; // Default true, set to false for headerless CSVs
  columnMapping: ColumnMapping;
}

// Pre-configured upload settings for each account
// These settings are automatically applied when uploading from the dashboard
export const ACCOUNT_UPLOAD_CONFIGS: Record<string, AccountUploadConfig> = {
  // French CIC BANQ Account
  'french-cic': {
    accountName: 'French CIC BANQ',
    fileType: 'csv',
    columnMapping: {
      dateColumn: 'Date',
      descriptionColumn: 'Description',
      debitColumn: 'Debit',
      creditColumn: 'Credit',
      balanceColumn: 'Balance',
      dateFormat: 'DD/MM/YYYY',
      decimalSeparator: ',',
    },
  },
  
  // Canadian Desjardins Account (ALL rows are data, no column headers)
  'canadian-desjardins': {
    accountName: 'Canadian Desjardins',
    fileType: 'csv',
    hasHeaders: false,
    columnMapping: {
      dateColumn: 'date',
      descriptionColumn: 'description',
      debitColumn: 'expense',
      creditColumn: 'revenue',
      balanceColumn: 'balance',
      dateFormat: 'YYYY/MM/DD',
      decimalSeparator: '.',
    },
  },
  
  // US Account
  'us-account': {
    accountName: 'US Account',
    fileType: 'pdf',
    columnMapping: {
      dateColumn: 'Date',
      descriptionColumn: 'Description',
      debitColumn: 'Withdrawals',
      creditColumn: 'Deposits',
      balanceColumn: 'Balance',
      dateFormat: 'MM/DD/YYYY',
      decimalSeparator: '.',
    },
  },
};

// Helper function to get config by account ID
export function getAccountUploadConfig(accountId: string): AccountUploadConfig | null {
  return ACCOUNT_UPLOAD_CONFIGS[accountId] || null;
}

// Helper function to determine account type from account name
export function getAccountConfigKey(accountName: string): string | null {
  const normalized = accountName.toLowerCase();
  
  if (normalized.includes('cic') || normalized.includes('french') || normalized.includes('european') || normalized.includes('eur')) {
    return 'french-cic';
  }
  
  if (normalized.includes('desjardins') || normalized.includes('canadian') || normalized.includes('cad')) {
    return 'canadian-desjardins';
  }
  
  if (normalized.includes('us') || normalized.includes('united states') || normalized.includes('usd')) {
    return 'us-account';
  }
  
  return null;
}
