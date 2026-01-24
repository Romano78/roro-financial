import { Transaction } from '@/types/transaction';
import { BankAccount, Currency } from '@/types/account';
import { convertCurrency } from './currency';

export function calculateAccountStats(
  transactions: Transaction[],
  accounts: BankAccount[],
  accountId: string | 'all',
  baseCurrency: Currency = 'CAD'
) {
  const filteredTransactions = accountId === 'all'
    ? transactions
    : transactions.filter(t => t.accountId === accountId);

  const filteredAccounts = accountId === 'all'
    ? accounts
    : accounts.filter(a => a.id === accountId);


  const totalBalance = filteredAccounts.reduce((sum, account) => {
    const converted = convertCurrency(account.balance, account.currency, baseCurrency);
    return sum + converted;
  }, 0);

  const income = filteredTransactions
    .filter(t => t.credit && t.credit > 0)
    .reduce((sum, t) => {
      const converted = convertCurrency(t.credit!, t.currency, baseCurrency);
      return sum + converted;
    }, 0);

  const expenses = filteredTransactions
    .filter(t => t.debit && t.debit > 0)
    .reduce((sum, t) => {
      const converted = convertCurrency(t.debit!, t.currency, baseCurrency);
      return sum + converted;
    }, 0);

  const transactionCount = filteredTransactions.length;

  return {
    totalBalance,
    income,
    expenses,
    transactionCount,
    currency: baseCurrency,
  };
}

export function getRecentTransactions(
  transactions: Transaction[],
  accountId: string | 'all',
  limit: number = 5
) {
  const filtered = accountId === 'all'
    ? transactions
    : transactions.filter(t => t.accountId === accountId);

  return filtered
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, limit);
}
