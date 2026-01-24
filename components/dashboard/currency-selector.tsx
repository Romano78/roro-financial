'use client';

import { Currency } from '@/types/account';
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface CurrencySelectorProps {
    selectedCurrency: Currency;
    onCurrencyChange: (currency: Currency) => void;
}

const CURRENCIES: { value: Currency; label: string; symbol: string }[] = [
    { value: 'CAD', label: 'CAD', symbol: 'CA$' },
    { value: 'USD', label: 'USD', symbol: '$' },
    { value: 'EUR', label: 'Euro', symbol: '€' },
];

export function CurrencySelector({ selectedCurrency, onCurrencyChange }: CurrencySelectorProps) {
    const [isOpen, setIsOpen] = useState(false);

    const selected = CURRENCIES.find(c => c.value === selectedCurrency);

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 px-3 py-2 text-sm bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-750 transition-colors"
            >
                <span className="font-medium">{selected?.symbol}</span>
                <span className="text-zinc-500">{selected?.value}</span>
                <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {isOpen && (
                <>
                    <div
                        className="fixed inset-0 z-10"
                        onClick={() => setIsOpen(false)}
                    />
                    <div className="absolute z-20 mt-1 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg shadow-lg overflow-hidden min-w-[160px]">
                        {CURRENCIES.map((currency) => (
                            <button
                                key={currency.value}
                                onClick={() => {
                                    onCurrencyChange(currency.value);
                                    setIsOpen(false);
                                }}
                                className={`w-full flex items-center gap-3 px-3 py-2 text-sm hover:bg-zinc-50 dark:hover:bg-zinc-750 transition-colors ${selectedCurrency === currency.value ? 'bg-zinc-50 dark:bg-zinc-750' : ''
                                    }`}
                            >
                                <span className="font-medium">{currency.symbol}</span>
                                <div className="text-left">
                                    <div className="font-medium">{currency.label}</div>
                                    <div className="text-xs text-zinc-500">{currency.value}</div>
                                </div>
                            </button>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}
