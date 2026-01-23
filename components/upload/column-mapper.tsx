'use client';

import { useState } from 'react';
import { ArrowLeft, ArrowRight, AlertCircle } from 'lucide-react';
import { ColumnMapping } from '@/services/fileParser';

interface ColumnMapperProps {
  headers: string[];
  preview: Record<string, string>[];
  onComplete: (mapping: ColumnMapping) => void;
  onBack: () => void;
}

const DATE_FORMATS = [
  { value: 'DD/MM/YYYY', label: 'French Format (15/01/2024)' },
  { value: 'MM/DD/YYYY', label: 'US Format (01/15/2024)' },
  { value: 'YYYY-MM-DD', label: 'Canadian Format (2024-01-15)' },
  { value: 'YYYY/MM/DD', label: 'ISO Format (2024/01/15)' },
];

export function ColumnMapper({ headers, preview, onComplete, onBack }: ColumnMapperProps) {
  const [dateColumn, setDateColumn] = useState('');
  const [descriptionColumn, setDescriptionColumn] = useState('');
  const [amountType, setAmountType] = useState<'single' | 'split'>('split');
  const [amountColumn, setAmountColumn] = useState('');
  const [debitColumn, setDebitColumn] = useState('');
  const [creditColumn, setCreditColumn] = useState('');
  const [balanceColumn, setBalanceColumn] = useState('');
  const [dateFormat, setDateFormat] = useState('DD/MM/YYYY');
  const [decimalSeparator, setDecimalSeparator] = useState<'.' | ','>('.');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = () => {
    if (!dateColumn || !descriptionColumn) {
      setError('Date and Description columns are required');
      return;
    }

    if (amountType === 'single' && !amountColumn) {
      setError('Amount column is required');
      return;
    }

    if (amountType === 'split' && (!debitColumn || !creditColumn)) {
      setError('Both Debit and Credit columns are required');
      return;
    }

    const mapping: ColumnMapping = {
      dateColumn,
      descriptionColumn,
      amountColumn: amountType === 'single' ? amountColumn : undefined,
      debitColumn: amountType === 'split' ? debitColumn : undefined,
      creditColumn: amountType === 'split' ? creditColumn : undefined,
      balanceColumn: balanceColumn || undefined,
      dateFormat,
      decimalSeparator,
    };

    onComplete(mapping);
  };

  return (
    <div className="bg-white dark:bg-zinc-950 rounded-lg border p-8">
      <h2 className="text-2xl font-bold mb-6">Map CSV Columns</h2>
      <p className="text-zinc-500 mb-8">
        Tell us which columns in your CSV correspond to transaction data. This mapping will be saved for future uploads.
      </p>

      {error && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <p className="text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}

      <div className="space-y-6 mb-8">
        <div>
          <label className="block text-sm font-medium mb-2">
            Date Column <span className="text-red-500">*</span>
          </label>
          <select
            value={dateColumn}
            onChange={(e) => setDateColumn(e.target.value)}
            className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-900"
          >
            <option value="">Select column...</option>
            {headers.map((header) => (
              <option key={header} value={header}>
                {header}
              </option>
            ))}
          </select>
          {dateColumn && preview[0] && (
            <p className="text-sm text-zinc-500 mt-1">Preview: {preview[0][dateColumn]}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Date Format</label>
          <select
            value={dateFormat}
            onChange={(e) => setDateFormat(e.target.value)}
            className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-900"
          >
            {DATE_FORMATS.map((format) => (
              <option key={format.value} value={format.value}>
                {format.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Description Column <span className="text-red-500">*</span>
          </label>
          <select
            value={descriptionColumn}
            onChange={(e) => setDescriptionColumn(e.target.value)}
            className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-900"
          >
            <option value="">Select column...</option>
            {headers.map((header) => (
              <option key={header} value={header}>
                {header}
              </option>
            ))}
          </select>
          {descriptionColumn && preview[0] && (
            <p className="text-sm text-zinc-500 mt-1">Preview: {preview[0][descriptionColumn]}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Amount Format</label>
          <div className="flex gap-4 mb-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                value="single"
                checked={amountType === 'single'}
                onChange={(e) => setAmountType(e.target.value as 'single' | 'split')}
                className="w-4 h-4"
              />
              <span>Single Column (rare)</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                value="split"
                checked={amountType === 'split'}
                onChange={(e) => setAmountType(e.target.value as 'single' | 'split')}
                className="w-4 h-4"
              />
              <span>Two Columns (Debit/Credit or Deposits/Withdrawals)</span>
            </label>
          </div>

          {amountType === 'single' ? (
            <div>
              <select
                value={amountColumn}
                onChange={(e) => setAmountColumn(e.target.value)}
                className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-900"
              >
                <option value="">Select amount column...</option>
                {headers.map((header) => (
                  <option key={header} value={header}>
                    {header}
                  </option>
                ))}
              </select>
              {amountColumn && preview[0] && (
                <p className="text-sm text-zinc-500 mt-1">Preview: {preview[0][amountColumn]}</p>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Debit Column</label>
                <select
                  value={debitColumn}
                  onChange={(e) => setDebitColumn(e.target.value)}
                  className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-900"
                >
                  <option value="">Select...</option>
                  {headers.map((header) => (
                    <option key={header} value={header}>
                      {header}
                    </option>
                  ))}
                </select>
                {debitColumn && preview[0] && (
                  <p className="text-sm text-zinc-500 mt-1">Preview: {preview[0][debitColumn]}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Credit Column</label>
                <select
                  value={creditColumn}
                  onChange={(e) => setCreditColumn(e.target.value)}
                  className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-900"
                >
                  <option value="">Select...</option>
                  {headers.map((header) => (
                    <option key={header} value={header}>
                      {header}
                    </option>
                  ))}
                </select>
                {creditColumn && preview[0] && (
                  <p className="text-sm text-zinc-500 mt-1">Preview: {preview[0][creditColumn]}</p>
                )}
              </div>
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Decimal Separator</label>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                value="."
                checked={decimalSeparator === '.'}
                onChange={(e) => setDecimalSeparator(e.target.value as '.' | ',')}
                className="w-4 h-4"
              />
              <span>Period (1,234.56)</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                value=","
                checked={decimalSeparator === ','}
                onChange={(e) => setDecimalSeparator(e.target.value as '.' | ',')}
                className="w-4 h-4"
              />
              <span>Comma (1.234,56)</span>
            </label>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Balance Column (Optional)</label>
          <select
            value={balanceColumn}
            onChange={(e) => setBalanceColumn(e.target.value)}
            className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-900"
          >
            <option value="">None</option>
            {headers.map((header) => (
              <option key={header} value={header}>
                {header}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex justify-between pt-6 border-t border-zinc-200 dark:border-zinc-800">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-6 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
        <button
          onClick={handleSubmit}
          className="flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
        >
          Continue
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
