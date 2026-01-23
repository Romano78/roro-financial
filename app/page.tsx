'use client';

import { StatsCard } from '@/components/dashboard/stats-card';
import { RecentTransactions } from '@/components/dashboard/recent-transactions';
import { SpendingByCategory } from '@/components/dashboard/spending-by-category';
import { AccountUploadCard } from '@/components/dashboard/account-upload-card';
import { Wallet, TrendingDown, TrendingUp, Receipt, CheckCircle, AlertCircle } from 'lucide-react';
import { useAccount } from '@/contexts/account-context';
import { calculateAccountStats, getRecentTransactions } from '@/lib/dashboard-utils';
import { formatCurrency } from '@/lib/currency';
import { useEffect, useState } from 'react';
import { getAccounts, getTransactions } from '@/lib/supabase/queries';
import { BankAccount } from '@/types/account';
import { Transaction } from '@/types/transaction';

export default function Home() {
  const { selectedAccount } = useAccount();
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const [accountsData, transactionsData] = await Promise.all([
          getAccounts(),
          getTransactions(selectedAccount),
        ]);
        setAccounts(accountsData);
        setTransactions(transactionsData);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [selectedAccount]);

  const stats = calculateAccountStats(transactions, accounts, selectedAccount);
  const recentTransactions = getRecentTransactions(transactions, selectedAccount, 5);

  const selectedAccountData = selectedAccount === 'all'
    ? null
    : accounts.find(acc => acc.id === selectedAccount);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-zinc-500">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const handleFileUpload = async (file: File, accountId: string) => {
    setUploadError(null);
    setUploadSuccess(false);

    try {
      const account = accounts.find(a => a.id === accountId);
      if (!account) {
        setUploadError('Account not found');
        return;
      }

      // Get account-specific configuration
      const { getAccountConfigKey, getAccountUploadConfig } = await import('@/lib/account-upload-configs');
      const configKey = getAccountConfigKey(account.name);

      if (!configKey) {
        setUploadError(`No configuration found for account: ${account.name}`);
        return;
      }

      const config = getAccountUploadConfig(configKey);
      if (!config) {
        setUploadError('Invalid account configuration');
        return;
      }

      let csvData: { headers: string[]; rows: Record<string, string>[] };

      // Parse file based on type
      if (config.fileType === 'pdf') {
        // Parse PDF
        const { parsePDFStatement, convertPDFToCSV } = await import('@/services/pdfParser');
        const pdfData = await parsePDFStatement(file);
        console.log('PDF parsed, transactions found:', pdfData.length);
        csvData = convertPDFToCSV(pdfData);
      } else {
        // Parse CSV with auto-detection
        const { parseCSVRaw } = await import('@/services/fileParser');
        csvData = await parseCSVRaw(file);
        console.log(csvData, 'CSVDATA')
      }

      // Apply pre-configured column mapping
      const { applyColumnMapping } = await import('@/services/fileParser');
      const parsedTransactions = applyColumnMapping(csvData.rows, config.columnMapping);

      // Process upload with AI categorization
      const { processUpload } = await import('@/lib/actions/upload-actions');
      await processUpload({
        accountId: account.id,
        transactions: parsedTransactions,
        currency: account.currency,
        columnMapping: config.columnMapping,
      });
      // Refresh data to show new transactions
      const [accountsData, transactionsData] = await Promise.all([
        getAccounts(),
        getTransactions(selectedAccount),
      ]);


      setAccounts(accountsData);
      setTransactions(transactionsData);

      setUploadSuccess(true);
      setTimeout(() => setUploadSuccess(false), 5000); // Hide success message after 5 seconds
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Upload failed. Please try again.';
      setUploadError(errorMessage);
      console.error('Upload failed:', error);
    }
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">
          {selectedAccount === 'all' ? 'All Accounts' : selectedAccountData?.name} Dashboard
        </h1>
        <p className="text-zinc-500 mt-1">
          {selectedAccount === 'all'
            ? 'Consolidated view of all your accounts'
            : `${selectedAccountData?.bankName} • ${selectedAccountData?.accountNumber}`
          }
        </p>
      </div>

      {/* Upload Section - Only show for individual accounts */}
      {selectedAccount !== 'all' && selectedAccountData && (() => {
        const { getAccountConfigKey, getAccountUploadConfig } = require('@/lib/account-upload-configs');
        const configKey = getAccountConfigKey(selectedAccountData.name);
        const config = configKey ? getAccountUploadConfig(configKey) : null;
        const fileType = config?.fileType || 'csv';

        return (
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-4">Upload Statement</h2>

            {/* Success Message */}
            {uploadSuccess && (
              <div className="mb-4 p-4 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-green-600 dark:text-green-400 font-medium">Upload successful!</p>
                  <p className="text-green-600 dark:text-green-400 text-sm">Your transactions have been imported and categorized.</p>
                </div>
              </div>
            )}

            {/* Error Message */}
            {uploadError && (
              <div className="mb-4 p-4 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-red-600 dark:text-red-400 font-medium">Upload failed</p>
                  <p className="text-red-600 dark:text-red-400 text-sm">{uploadError}</p>
                </div>
              </div>
            )}

            <AccountUploadCard
              accountName={selectedAccountData.name}
              accountId={selectedAccountData.id}
              currency={selectedAccountData.currency}
              fileType={fileType}
              onFileSelect={handleFileUpload}
            />
          </div>
        );
      })()}

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <StatsCard
          title="Total Balance"
          value={formatCurrency(stats.totalBalance, stats.currency)}
          change=""
          changeType="positive"
          icon={Wallet}
        />
        <StatsCard
          title="Monthly Spending"
          value={formatCurrency(stats.expenses, stats.currency)}
          change=""
          changeType="negative"
          icon={TrendingDown}
        />
        <StatsCard
          title="Monthly Income"
          value={formatCurrency(stats.income, stats.currency)}
          change=""
          changeType="positive"
          icon={TrendingUp}
        />
        <StatsCard
          title="Transactions"
          value={stats.transactionCount.toString()}
          change={`${recentTransactions.length} recent`}
          changeType="neutral"
          icon={Receipt}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <RecentTransactions transactions={recentTransactions} />
        <SpendingByCategory transactions={transactions} baseCurrency={stats.currency} />
      </div>
    </div>
  );
}
