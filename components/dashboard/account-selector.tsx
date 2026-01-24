'use client';

import { useRouter, usePathname, useParams } from 'next/navigation';
import { Check, ChevronDown } from 'lucide-react';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { getAccounts } from '@/lib/supabase/queries';
import { BankAccount } from '@/types/account';

export function AccountSelector() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  
  const [isOpen, setIsOpen] = useState(false);
  const [accounts, setAccounts] = useState<BankAccount[]>([]);

  // Determine current selection from URL
  const isAccountPage = pathname.startsWith('/accounts/');
  const currentAccountId = isAccountPage ? (params.id as string) : null;

  useEffect(() => {
    async function fetchAccounts() {
      try {
        const data = await getAccounts();
        setAccounts(data);
      } catch (error) {
        console.error('Error fetching accounts:', error);
      }
    }
    fetchAccounts();
  }, []);

  const selectedAccountData = currentAccountId 
    ? accounts.find(acc => acc.id === currentAccountId)
    : null;

  const handleSelectAll = () => {
    router.push('/');
    setIsOpen(false);
  };

  const handleSelectAccount = (accountId: string) => {
    router.push(`/accounts/${accountId}`);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between w-full px-4 py-3 text-sm font-medium text-left bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-750 transition-colors"
      >
        <div className="flex items-center gap-3">
          {!currentAccountId ? (
            <>
              <div className="w-3 h-3 rounded-full bg-linear-to-r from-blue-500 via-green-500 to-purple-500" />
              <span>All Accounts</span>
            </>
          ) : (
            <>
              <div className={cn('w-3 h-3 rounded-full', selectedAccountData?.color)} />
              <div>
                <div className="font-medium">{selectedAccountData?.name}</div>
                <div className="text-xs text-zinc-500">{selectedAccountData?.bankName}</div>
              </div>
            </>
          )}
        </div>
        <ChevronDown className={cn(
          'w-4 h-4 transition-transform',
          isOpen && 'transform rotate-180'
        )} />
      </button>

      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-10" 
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute z-20 w-full mt-2 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg shadow-lg overflow-hidden">
            <button
              onClick={handleSelectAll}
              className={cn(
                'flex items-center justify-between w-full px-4 py-3 text-sm hover:bg-zinc-50 dark:hover:bg-zinc-750 transition-colors',
                !currentAccountId && 'bg-zinc-50 dark:bg-zinc-750'
              )}
            >
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-linear-to-r from-blue-500 via-green-500 to-purple-500" />
                <span className="font-medium">All Accounts</span>
              </div>
              {!currentAccountId && (
                <Check className="w-4 h-4 text-blue-600" />
              )}
            </button>

            <div className="border-t border-zinc-200 dark:border-zinc-700" />

            {accounts.map((account) => (
              <button
                key={account.id}
                onClick={() => handleSelectAccount(account.id)}
                className={cn(
                  'flex items-center justify-between w-full px-4 py-3 text-sm hover:bg-zinc-50 dark:hover:bg-zinc-750 transition-colors',
                  currentAccountId === account.id && 'bg-zinc-50 dark:bg-zinc-750'
                )}
              >
                <div className="flex items-center gap-3">
                  <div className={cn('w-3 h-3 rounded-full', account.color)} />
                  <div className="text-left">
                    <div className="font-medium">{account.name}</div>
                    <div className="text-xs text-zinc-500">{account.bankName} • {account.accountNumber}</div>
                  </div>
                </div>
                {currentAccountId === account.id && (
                  <Check className="w-4 h-4 text-blue-600" />
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
