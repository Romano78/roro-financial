'use client';

import { StatsCard } from '@/components/dashboard/stats-card';
import { RecentTransactions } from '@/components/dashboard/recent-transactions';
import { Wallet, TrendingDown, TrendingUp, Receipt } from 'lucide-react';
import { useAccount } from '@/contexts/account-context';
import { calculateAccountStats, getRecentTransactions } from '@/lib/dashboard-utils';
import { formatCurrency } from '@/lib/currency';
import { useEffect, useState } from 'react';
import { getAccounts, getTransactions } from '@/lib/supabase/queries';
import { BankAccount } from '@/types/account';
import { Transaction } from '@/types/transaction';

export default function Home() {
  const { selectedAccount } = useAccount();
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const [accountsData, transactionsData] = await Promise.all([
          getAccounts(),
          getTransactions(selectedAccount),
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
  }, [selectedAccount]);

  const stats = calculateAccountStats(transactions, accounts, selectedAccount);
  const recentTransactions = getRecentTransactions(transactions, selectedAccount, 5);
  
  const selectedAccountData = selectedAccount === 'all' 
    ? null 
    : accounts.find(acc => acc.id === selectedAccount);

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
      <div className="mb-8">
        <h1 className="text-3xl font-bold">
          {selectedAccount === 'all' ? 'All Accounts' : selectedAccountData?.name} Dashboard
        </h1>
        <p className="text-zinc-500 mt-1">
          {selectedAccount === 'all' 
            ? 'Consolidated view of all your accounts' 
            : `${selectedAccountData?.bankName} • ${selectedAccountData?.accountNumber}`
          }
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <StatsCard
          title="Total Balance"
          value={formatCurrency(stats.totalBalance, stats.currency)}
          change="+2.5% from last month"
          changeType="positive"
          icon={Wallet}
        />
        <StatsCard
          title="Monthly Spending"
          value={formatCurrency(stats.expenses, stats.currency)}
          change="+12% from last month"
          changeType="negative"
          icon={TrendingDown}
        />
        <StatsCard
          title="Monthly Income"
          value={formatCurrency(stats.income, stats.currency)}
          change="+8% from last month"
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

      <div className="grid gap-6 lg:grid-cols-2">
        <RecentTransactions transactions={recentTransactions} />
        
        <div className="rounded-lg border bg-white p-6 dark:bg-zinc-950">
          <h3 className="text-lg font-semibold mb-4">Spending by Category</h3>
          <div className="flex items-center justify-center h-64 text-zinc-500">
            Chart placeholder - Will add Recharts later
          </div>
        </div>
      </div>
    </div>
  );
}
