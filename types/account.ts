export type Currency = 'CAD' | 'USD' | 'EUR';

export type BankAccount = {
  id: string;
  name: string;
  currency: Currency;
  balance: number;
  bankName: string;
  accountNumber: string;
  color: string;
};

export type AccountFilter = 'all' | string;
