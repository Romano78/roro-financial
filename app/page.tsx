import { DashboardWrapper } from '@/components/dashboard/dashboard-wrapper';
import { getAccounts, getTransactions } from '@/lib/supabase/queries';

export default async function Home() {
  // Server-side data fetching
  const [accounts, transactions] = await Promise.all([
    getAccounts(),
    getTransactions('all'),
  ]);

  return <DashboardWrapper accounts={accounts} transactions={transactions} />;
}
