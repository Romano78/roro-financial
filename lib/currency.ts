import { Currency } from '@/types/account';

const CURRENCY_SYMBOLS: Record<Currency, string> = {
  CAD: 'CA$',
  USD: '$',
  EUR: '€',
};

// Static exchange rates (update manually as needed)
// Last updated: January 2026
const EXCHANGE_RATES: Record<string, number> = {
  // CAD conversions
  CAD_TO_USD: 0.74,
  CAD_TO_EUR: 0.68,
  // USD conversions
  USD_TO_CAD: 1.35,
  USD_TO_EUR: 0.92,
  // EUR conversions
  EUR_TO_CAD: 1.47,
  EUR_TO_USD: 1.09,
};

export function getCurrencySymbol(currency: Currency): string {
  return CURRENCY_SYMBOLS[currency] || currency;
}

export function formatCurrency(amount: number, currency: Currency): string {
  const symbol = getCurrencySymbol(currency);
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(amount));
  
  return amount < 0 ? `-${symbol}${formatted}` : `${symbol}${formatted}`;
}

export function convertCurrency(
  amount: number,
  from: Currency,
  to: Currency
): number {
  if (from === to) return amount;
  
  const rateKey = `${from}_TO_${to}`;
  const rate = EXCHANGE_RATES[rateKey];
  
  if (!rate) {
    console.warn(`Exchange rate not found for ${from} to ${to}`);
    return amount;
  }
  
  return amount * rate;
}

export function getExchangeRate(from: Currency, to: Currency): number {
  if (from === to) return 1;
  
  const rateKey = `${from}_TO_${to}`;
  return EXCHANGE_RATES[rateKey] || 1;
}
