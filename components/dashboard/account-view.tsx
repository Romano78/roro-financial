'use client';

import { useState } from 'react';
import { Transaction } from '@/types/transaction';
import { BankAccount, Currency } from '@/types/account';
import { TransactionTable } from './transaction-table';
import { SpendingByCategory } from './spending-by-category';
import { cn } from '@/lib/utils';

interface AccountViewProps {
  transactions: Transaction[];
  accounts: BankAccount[];
  baseCurrency: Currency;
}

type TabType = 'transactions' | 'categories';

export function AccountView({ transactions, accounts, baseCurrency }: AccountViewProps) {
  const [activeTab, setActiveTab] = useState<TabType>('transactions');

  const tabs: { id: TabType; label: string }[] = [
    { id: 'transactions', label: 'All Transactions' },
    { id: 'categories', label: 'Spending by Category' },
  ];

  return (
    <div>
      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-zinc-100 dark:bg-zinc-800 p-1 rounded-lg w-fit">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'px-4 py-2 rounded-md text-sm font-medium transition-colors',
              activeTab === tab.id
                ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-sm'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'transactions' && (
        <TransactionTable
          transactions={transactions}
          accounts={accounts}
          showAccountColumn={false}
          pageSize={15}
        />
      )}

      {activeTab === 'categories' && (
        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6">
          <SpendingByCategory
            transactions={transactions}
            baseCurrency={baseCurrency}
            fullWidth
          />
        </div>
      )}
    </div>
  );
}
