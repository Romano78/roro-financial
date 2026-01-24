'use client';

import { useState } from 'react';
import { StatsCard } from '@/components/dashboard/stats-card';
import { RecentTransactions } from '@/components/dashboard/recent-transactions';
import { SpendingByCategory } from '@/components/dashboard/spending-by-category';
import { CurrencySelector } from '@/components/dashboard/currency-selector';
import { Wallet, TrendingDown, TrendingUp, Receipt } from 'lucide-react';
import { calculateAccountStats, getRecentTransactions } from '@/lib/dashboard-utils';
import { formatCurrency } from '@/lib/currency';
import { BankAccount, Currency } from '@/types/account';
import { Transaction } from '@/types/transaction';

interface DashboardWrapperProps {
  accounts: BankAccount[];
  transactions: Transaction[];
}

export function DashboardWrapper({ accounts, transactions }: DashboardWrapperProps) {
  const [baseCurrency, setBaseCurrency] = useState<Currency>('CAD');

  const stats = calculateAccountStats(transactions, accounts, 'all', baseCurrency);
  const recentTransactions = getRecentTransactions(transactions, 'all', 5);

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-zinc-500 mt-1">Consolidated view of all your accounts</p>
        </div>
        <CurrencySelector
          selectedCurrency={baseCurrency}
          onCurrencyChange={setBaseCurrency}
        />
      </div>

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <StatsCard
          title="Total Balance"
          value={formatCurrency(stats.totalBalance, stats.currency)}
          change=""
          changeType="positive"
          icon={Wallet}
        />
        <StatsCard
          title="Monthly Spending"
          value={formatCurrency(stats.expenses, stats.currency)}
          change=""
          changeType="negative"
          icon={TrendingDown}
        />
        <StatsCard
          title="Monthly Income"
          value={formatCurrency(stats.income, stats.currency)}
          change=""
          changeType="positive"
          icon={TrendingUp}
        />
        <StatsCard
          title="Transactions"
          value={stats.transactionCount.toString()}
          change={`${recentTransactions.length} recent`}
          changeType="neutral"
          icon={Receipt}
        />
      </div>

      {/* Dashboard Content */}
      <div className="grid gap-6 lg:grid-cols-2">
        <RecentTransactions transactions={recentTransactions} accounts={accounts} showAccountBadge />
        <SpendingByCategory transactions={transactions} baseCurrency={stats.currency} />
      </div>
    </div>
  );
}
