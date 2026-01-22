import { StatsCard } from '@/components/dashboard/stats-card';
import { RecentTransactions } from '@/components/dashboard/recent-transactions';
import { Wallet, TrendingDown, TrendingUp, Receipt } from 'lucide-react';

export default function Home() {
  const mockTransactions = [
    {
      id: '1',
      date: '2025-01-20',
      description: 'Grocery Store',
      amount: -85.42,
      currency: 'CAD',
      category: 'Groceries',
    },
    {
      id: '2',
      date: '2025-01-19',
      description: 'Salary Deposit',
      amount: 3500.00,
      currency: 'CAD',
      category: 'Income',
    },
    {
      id: '3',
      date: '2025-01-18',
      description: 'Restaurant',
      amount: -45.20,
      currency: 'CAD',
      category: 'Dining',
    },
  ];

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-zinc-500 mt-1">Welcome back! Here's your financial overview.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <StatsCard
          title="Total Balance"
          value="CA$12,450.00"
          change="+2.5% from last month"
          changeType="positive"
          icon={Wallet}
        />
        <StatsCard
          title="Monthly Spending"
          value="CA$2,340.50"
          change="+12% from last month"
          changeType="negative"
          icon={TrendingDown}
        />
        <StatsCard
          title="Monthly Income"
          value="CA$5,200.00"
          change="+8% from last month"
          changeType="positive"
          icon={TrendingUp}
        />
        <StatsCard
          title="Transactions"
          value="142"
          change="23 this week"
          changeType="neutral"
          icon={Receipt}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <RecentTransactions transactions={mockTransactions} />
        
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
