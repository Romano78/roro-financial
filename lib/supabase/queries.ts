import { supabase } from '../supabase';
import { BankAccount, Currency } from '@/types/account';
import { Transaction } from '@/types/transaction';

export async function getAccount(accountId: string): Promise<BankAccount | null> {
  const { data, error } = await supabase
    .from('accounts')
    .select('*')
    .eq('id', accountId)
    .single();

  if (error) {
    console.error('Error fetching account:', error);
    return null;
  }

  if (!data) {
    return null;
  }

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
    .select(`
      *,
      category:categories(id, name, color, icon, type)
    `)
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
    debit: transaction.debit ? parseFloat(transaction.debit) : undefined,
    credit: transaction.credit ? parseFloat(transaction.credit) : undefined,
    balance: transaction.balance ? parseFloat(transaction.balance) : undefined,
    transactionType: transaction.transaction_type,
    referenceNumber: transaction.reference_number,
    currency: transaction.currency as Currency,
    category: transaction.category?.name || 'Uncategorized',
    categoryColor: transaction.category?.color,
    categoryIcon: transaction.category?.icon,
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

export async function getColumnMapping(accountId: string) {
  const { data, error } = await supabase
    .from('account_column_mappings')
    .select('*')
    .eq('account_id', accountId)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      return null;
    }
    console.error('Error fetching column mapping:', error);
    throw error;
  }

  if (!data) return null;

  return {
    id: data.id,
    accountId: data.account_id,
    dateColumn: data.date_column,
    descriptionColumn: data.description_column,
    amountColumn: data.amount_column,
    debitColumn: data.debit_column,
    creditColumn: data.credit_column,
    balanceColumn: data.balance_column,
    typeColumn: data.type_column,
    referenceColumn: data.reference_column,
    dateFormat: data.date_format,
    decimalSeparator: data.decimal_separator,
    hasHeaderRow: data.has_header_row,
  };
}

export async function saveColumnMapping(mapping: {
  accountId: string;
  dateColumn: string;
  descriptionColumn: string;
  amountColumn?: string;
  debitColumn?: string;
  creditColumn?: string;
  balanceColumn?: string;
  typeColumn?: string;
  referenceColumn?: string;
  dateFormat: string;
  decimalSeparator: '.' | ',';
  hasHeaderRow: boolean;
}) {
  const { data, error } = await supabase
    .from('account_column_mappings')
    .upsert({
      account_id: mapping.accountId,
      date_column: mapping.dateColumn,
      description_column: mapping.descriptionColumn,
      amount_column: mapping.amountColumn,
      debit_column: mapping.debitColumn,
      credit_column: mapping.creditColumn,
      balance_column: mapping.balanceColumn,
      type_column: mapping.typeColumn,
      reference_column: mapping.referenceColumn,
      date_format: mapping.dateFormat,
      decimal_separator: mapping.decimalSeparator,
      has_header_row: mapping.hasHeaderRow,
    }, {
      onConflict: 'account_id'
    })
    .select()
    .single();

  if (error) {
    console.error('Error saving column mapping:', error);
    throw error;
  }

  return data;
}

export async function saveTransactions(
  accountId: string,
  transactions: Array<{
    date: string;
    description: string;
    debit?: number;
    credit?: number;
    currency: Currency;
    balance?: number;
    transactionType?: string;
    referenceNumber?: string;
    categoryId?: string;
  }>
) {
  const { data, error } = await supabase
    .from('transactions')
    .insert(
      transactions.map(t => ({
        account_id: accountId,
        date: t.date,
        description: t.description,
        debit: t.debit,
        credit: t.credit,
        currency: t.currency,
        balance: t.balance,
        transaction_type: t.transactionType,
        reference_number: t.referenceNumber,
        category_id: t.categoryId,
      }))
    )
    .select();

  if (error) {
    console.error('Error saving transactions:', error);
    throw error;
  }

  return data;
}

export async function updateAccountBalance(accountId: string, balance: number) {
  const { error } = await supabase
    .from('accounts')
    .update({ balance })
    .eq('id', accountId);

  if (error) {
    console.error('Error updating account balance:', error);
    throw error;
  }
}

export async function getCategories() {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('name', { ascending: true });

  if (error) {
    console.error('Error fetching categories:', error);
    throw error;
  }

  return data || [];
}
