'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Receipt,
  Tag,
  Settings,
  Wallet
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { AccountSelector } from './account-selector';

export function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="flex h-screen w-64 flex-col border-r bg-white dark:bg-zinc-950">
      {/* Logo */}
      <div className="flex h-16 items-center gap-2 border-b px-6">
        <Wallet className="h-6 w-6 text-indigo-600" />
        <span className="text-xl font-bold">Booker</span>
      </div>

      {/* Account Selector */}
      <div className="p-3 border-b">
        <AccountSelector />
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-4">
      </nav>

      {/* User Info */}
      <div className="border-t p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 dark:bg-indigo-950">
            <span className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
              RP
            </span>
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium">Romain Pena</p>
            <p className="text-xs text-zinc-500">Personal Account</p>
          </div>
        </div>
      </div>
    </div>
  );
}
