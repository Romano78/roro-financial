'use client';

import { createContext, useContext, useState, ReactNode } from 'react';
import { AccountFilter } from '@/types/account';

type AccountContextType = {
  selectedAccount: AccountFilter;
  setSelectedAccount: (accountId: AccountFilter) => void;
};

const AccountContext = createContext<AccountContextType | undefined>(undefined);

export function AccountProvider({ children }: { children: ReactNode }) {
  const [selectedAccount, setSelectedAccount] = useState<AccountFilter>('all');

  return (
    <AccountContext.Provider value={{ selectedAccount, setSelectedAccount }}>
      {children}
    </AccountContext.Provider>
  );
}

export function useAccount() {
  const context = useContext(AccountContext);
  if (context === undefined) {
    throw new Error('useAccount must be used within an AccountProvider');
  }
  return context;
}
