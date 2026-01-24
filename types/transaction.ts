import { Currency } from './account';

export type Transaction = {
  id: string;
  accountId: string;
  date: string;
  description: string;
  debit?: number;
  credit?: number;
  balance?: number;
  transactionType?: string;
  referenceNumber?: string;
  currency: Currency;
  category: string;
  categoryColor?: string;
  categoryIcon?: string;
  notes?: string;
};
