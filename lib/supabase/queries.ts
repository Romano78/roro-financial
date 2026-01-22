import { supabase } from '../supabase';
import { BankAccount, Currency } from '@/types/account';
import { Transaction } from '@/types/transaction';

export async function getAccounts(): Promise<BankAccount[]> {
  const { data, error } = await supabase
    .from('accounts')
    .select('*')
    .order('created_at', { ascending: true });

  if (error) {
    console.error('Error fetching accounts:', error);
    throw error;
  }

  return (data || []).map(account => ({
    id: account.id,
    name: account.name,
    currency: account.currency as Currency,
    balance: parseFloat(account.balance || '0'),
    bankName: account.country,
    accountNumber: '****',
    color: getColorForCurrency(account.currency),
  }));
}

export async function getTransactions(accountId?: string): Promise<Transaction[]> {
  let query = supabase
    .from('transactions')
    .select('*')
    .order('date', { ascending: false });

  if (accountId && accountId !== 'all') {
    query = query.eq('account_id', accountId);
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching transactions:', error);
    throw error;
  }

  return (data || []).map(transaction => ({
    id: transaction.id,
    accountId: transaction.account_id,
    date: transaction.date,
    description: transaction.description,
    amount: parseFloat(transaction.amount),
    currency: transaction.currency as Currency,
    category: 'Uncategorized',
    notes: transaction.reference_number,
  }));
}

export async function getAccountById(accountId: string): Promise<BankAccount | null> {
  const { data, error } = await supabase
    .from('accounts')
    .select('*')
    .eq('id', accountId)
    .single();

  if (error) {
    console.error('Error fetching account:', error);
    return null;
  }

  if (!data) return null;

  return {
    id: data.id,
    name: data.name,
    currency: data.currency as Currency,
    balance: parseFloat(data.balance || '0'),
    bankName: data.country,
    accountNumber: '****',
    color: getColorForCurrency(data.currency),
  };
}

function getColorForCurrency(currency: string): string {
  const colorMap: Record<string, string> = {
    CAD: 'bg-blue-500',
    USD: 'bg-green-500',
    EUR: 'bg-purple-500',
  };
  return colorMap[currency] || 'bg-gray-500';
}
