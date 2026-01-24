'use client';

import { StatsCard } from '@/components/dashboard/stats-card';
import { RecentTransactions } from '@/components/dashboard/recent-transactions';
import { SpendingByCategory } from '@/components/dashboard/spending-by-category';
import { Wallet, TrendingDown, TrendingUp, Receipt } from 'lucide-react';
import { calculateAccountStats, getRecentTransactions } from '@/lib/dashboard-utils';
import { formatCurrency } from '@/lib/currency';
import { useEffect, useState } from 'react';
import { getAccounts, getTransactions } from '@/lib/supabase/queries';
import { BankAccount } from '@/types/account';
import { Transaction } from '@/types/transaction';

export default function Home() {
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const [accountsData, transactionsData] = await Promise.all([
          getAccounts(),
          getTransactions('all'),
        ]);
        setAccounts(accountsData);
        setTransactions(transactionsData);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const stats = calculateAccountStats(transactions, accounts, 'all');
  const recentTransactions = getRecentTransactions(transactions, 'all', 5);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-zinc-500">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-zinc-500 mt-1">Consolidated view of all your accounts</p>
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
