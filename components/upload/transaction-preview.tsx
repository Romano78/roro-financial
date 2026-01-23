'use client';

import { ArrowLeft, ArrowRight, AlertCircle } from 'lucide-react';
import { ParsedTransaction } from '@/services/fileParser';
import { Currency } from '@/types/account';
import { formatCurrency } from '@/lib/currency';

interface TransactionPreviewProps {
  transactions: ParsedTransaction[];
  currency: Currency;
  onConfirm: () => void;
  onBack: () => void;
}

export function TransactionPreview({ transactions, currency, onConfirm, onBack }: TransactionPreviewProps) {
  const totalIncome = transactions
    .filter(t => t.amount > 0)
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = transactions
    .filter(t => t.amount < 0)
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  const netChange = totalIncome - totalExpenses;

  return (
    <div className="bg-white dark:bg-zinc-950 rounded-lg border p-8">
      <h2 className="text-2xl font-bold mb-6">Preview Transactions</h2>
      <p className="text-zinc-500 mb-8">
        Review the parsed transactions before uploading. AI will automatically categorize them.
      </p>

      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="p-4 bg-green-50 dark:bg-green-950 rounded-lg border border-green-200 dark:border-green-800">
          <p className="text-sm text-green-600 dark:text-green-400 mb-1">Total Income</p>
          <p className="text-2xl font-bold text-green-700 dark:text-green-300">
            {formatCurrency(totalIncome, currency)}
          </p>
        </div>
        <div className="p-4 bg-red-50 dark:bg-red-950 rounded-lg border border-red-200 dark:border-red-800">
          <p className="text-sm text-red-600 dark:text-red-400 mb-1">Total Expenses</p>
          <p className="text-2xl font-bold text-red-700 dark:text-red-300">
            {formatCurrency(totalExpenses, currency)}
          </p>
        </div>
        <div className="p-4 bg-indigo-50 dark:bg-indigo-950 rounded-lg border border-indigo-200 dark:border-indigo-800">
          <p className="text-sm text-indigo-600 dark:text-indigo-400 mb-1">Net Change</p>
          <p className={`text-2xl font-bold ${netChange >= 0 ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'}`}>
            {formatCurrency(Math.abs(netChange), currency)}
          </p>
        </div>
      </div>

      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Transactions ({transactions.length})</h3>
          <p className="text-sm text-zinc-500">Showing first 10 transactions</p>
        </div>

        <div className="border border-zinc-200 dark:border-zinc-800 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-zinc-50 dark:bg-zinc-900">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">Date</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">Description</th>
                  <th className="px-4 py-3 text-right text-sm font-medium">Amount</th>
                  {transactions.some(t => t.balance !== undefined) && (
                    <th className="px-4 py-3 text-right text-sm font-medium">Balance</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {transactions.slice(0, 10).map((transaction, idx) => (
                  <tr key={idx} className="hover:bg-zinc-50 dark:hover:bg-zinc-900">
                    <td className="px-4 py-3 text-sm whitespace-nowrap">
                      {new Date(transaction.date).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <div className="max-w-md truncate">{transaction.description}</div>
                    </td>
                    <td className={`px-4 py-3 text-sm text-right font-medium whitespace-nowrap ${
                      transaction.amount >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {transaction.amount >= 0 ? '+' : '-'}
                      {formatCurrency(Math.abs(transaction.amount), currency)}
                    </td>
                    {transactions.some(t => t.balance !== undefined) && (
                      <td className="px-4 py-3 text-sm text-right whitespace-nowrap">
                        {transaction.balance !== undefined
                          ? formatCurrency(transaction.balance, currency)
                          : '-'}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {transactions.length > 10 && (
          <p className="text-sm text-zinc-500 mt-4 text-center">
            ... and {transactions.length - 10} more transactions
          </p>
        )}
      </div>

      <div className="p-4 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg mb-8">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm text-blue-900 dark:text-blue-100 font-medium mb-1">
              AI Categorization
            </p>
            <p className="text-sm text-blue-700 dark:text-blue-300">
              Transactions will be automatically categorized using AI. You can review categories on the dashboard.
            </p>
          </div>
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
          onClick={onConfirm}
          className="flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
        >
          Confirm & Upload
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
