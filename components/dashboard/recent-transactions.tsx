'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Transaction } from '@/types/transaction';
import { formatCurrency } from '@/lib/currency';
import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';
import { getAccounts } from '@/lib/supabase/queries';
import { BankAccount } from '@/types/account';

interface RecentTransactionsProps {
  transactions: Transaction[];
  accounts?: BankAccount[];
  showAccountBadge?: boolean;
}

export function RecentTransactions({
  transactions,
  accounts: propAccounts,
  showAccountBadge = false
}: RecentTransactionsProps) {
  const [fetchedAccounts, setFetchedAccounts] = useState<BankAccount[]>([]);
  const accounts = propAccounts ?? fetchedAccounts;

  useEffect(() => {
    if (propAccounts) return; // Skip fetch if accounts provided via props
    async function fetchAccounts() {
      try {
        const data = await getAccounts();
        setFetchedAccounts(data);
      } catch (error) {
        console.error('Error fetching accounts:', error);
      }
    }
    fetchAccounts();
  }, [propAccounts]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Transactions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {transactions.length === 0 ? (
            <p className="text-sm text-zinc-500 text-center py-8">
              No transactions yet. Upload your bank statements to get started.
            </p>
          ) : (
            transactions.map((transaction) => {
              const account = accounts.find(acc => acc.id === transaction.accountId);
              return (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0"
                >
                  <div className="flex-1">
                    <p className="text-sm font-medium">{transaction.description}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-xs text-zinc-500">{transaction.date}</p>
                      <span className="text-xs text-zinc-400">•</span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800">
                        {transaction.category}
                      </span>
                      {showAccountBadge && account && (
                        <>
                          <span className="text-xs text-zinc-400">•</span>
                          <span className={cn(
                            'text-xs px-2 py-0.5 rounded-full flex items-center gap-1',
                            'bg-zinc-100 dark:bg-zinc-800'
                          )}>
                            <div className={cn('w-2 h-2 rounded-full', account.color)} />
                            {account.currency}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="text-sm font-semibold">
                    {transaction.debit ? (
                      <span className="text-red-600 dark:text-red-400">
                        {formatCurrency(transaction.debit, transaction.currency)}
                      </span>
                    ) : transaction.credit ? (
                      <span className="text-green-600 dark:text-green-400">
                        {formatCurrency(transaction.credit, transaction.currency)}
                      </span>
                    ) : (
                      <span className="text-zinc-400">—</span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </CardContent>
    </Card>
  );
}
