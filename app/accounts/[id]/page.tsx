'use server';

import { AccountWrapper } from '@/components/dashboard/account-wrapper';
import { getAccount, getTransactions } from '@/lib/supabase/queries';

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function AccountPage({ params }: PageProps) {
  const { id: accountId } = await params;

  // Debug: Log what we're getting
  console.log('Server: accountId from params:', accountId);

  // Server-side data fetching - only fetch the specific account
  const [account, transactions] = await Promise.all([
    getAccount(accountId),
    getTransactions(accountId),
  ]);

  console.log('Server: account:', account);
  console.log('Server: transactions:', transactions);

  if (!account) {
    return <div>404 - Account not found</div>;
  }


  return <AccountWrapper account={account} transactions={transactions} />;
}
