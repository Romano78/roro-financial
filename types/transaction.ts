import { Currency } from './account';

export type Transaction = {
  id: string;
  accountId: string;
  date: string;
  description: string;
  amount: number;
  currency: Currency;
  category: string;
  categoryColor?: string;
  categoryIcon?: string;
  notes?: string;
};
