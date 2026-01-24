'use client';

import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { Transaction } from '@/types/transaction';
import { convertCurrency } from '@/lib/currency';
import { Currency } from '@/types/account';

interface SpendingByCategoryProps {
  transactions: Transaction[];
  baseCurrency: Currency;
  fullWidth?: boolean;
}

export function SpendingByCategory({ transactions, baseCurrency, fullWidth = false }: SpendingByCategoryProps) {
  const categoryData = transactions
    .filter(t => t.debit && t.debit > 0)
    .reduce((acc, transaction) => {
      const category = transaction.category || 'Uncategorized';
      const amount = convertCurrency(
        transaction.debit!,
        transaction.currency,
        baseCurrency
      );
      
      if (!acc[category]) {
        acc[category] = {
          name: category,
          value: 0,
          color: transaction.categoryColor || '#6b7280',
        };
      }
      acc[category].value += amount;
      return acc;
    }, {} as Record<string, { name: string; value: number; color: string }>);

  const chartData = Object.values(categoryData)
    .sort((a, b) => b.value - a.value)
    .slice(0, 8);

  if (chartData.length === 0) {
    return (
      <div className={fullWidth ? '' : 'rounded-lg border bg-white p-6 dark:bg-zinc-950'}>
        <h3 className="text-lg font-semibold mb-4">Spending by Category</h3>
        <div className="flex items-center justify-center h-64 text-zinc-500">
          No expense data available. Upload a bank statement to see your spending breakdown.
        </div>
      </div>
    );
  }

  const total = chartData.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className={fullWidth ? '' : 'rounded-lg border bg-white p-6 dark:bg-zinc-950'}>
      <h3 className="text-lg font-semibold mb-4">Spending by Category</h3>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value: number | undefined) => {
              const symbol = baseCurrency === 'CAD' ? 'CA$' : baseCurrency === 'USD' ? '$' : '€';
              return `${symbol}${(value || 0).toFixed(2)}`;
            }}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="mt-4 space-y-2">
        {chartData.map((item, index) => (
          <div key={index} className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              <span>{item.name}</span>
            </div>
            <span className="font-medium">
              {((item.value / total) * 100).toFixed(1)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
