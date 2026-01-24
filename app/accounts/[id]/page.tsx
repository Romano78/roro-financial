'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { StatsCard } from '@/components/dashboard/stats-card';
import { AccountView } from '@/components/dashboard/account-view';
import { AccountUploadCard } from '@/components/dashboard/account-upload-card';
import { CurrencySelector } from '@/components/dashboard/currency-selector';
import { Wallet, TrendingDown, TrendingUp, Receipt, CheckCircle, AlertCircle } from 'lucide-react';
import { calculateAccountStats } from '@/lib/dashboard-utils';
import { formatCurrency } from '@/lib/currency';
import { getAccounts, getTransactions } from '@/lib/supabase/queries';
import { BankAccount, Currency } from '@/types/account';
import { Transaction } from '@/types/transaction';

export default function AccountPage() {
  const params = useParams();
  const accountId = params.id as string;

  const [account, setAccount] = useState<BankAccount | null>(null);
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [baseCurrency, setBaseCurrency] = useState<Currency>('CAD');

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const [accountsData, transactionsData] = await Promise.all([
          getAccounts(),
          getTransactions(accountId),
        ]);
        setAccounts(accountsData);
        setTransactions(transactionsData);
        setAccount(accountsData.find(a => a.id === accountId) || null);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [accountId]);


  const stats = calculateAccountStats(transactions, accounts, accountId, baseCurrency);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-zinc-500">Loading account...</p>
        </div>
      </div>
    );
  }

  if (!account) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <p className="text-zinc-500">Account not found</p>
        </div>
      </div>
    );
  }

  const handleFileUpload = async (file: File) => {
    setUploadError(null);
    setUploadSuccess(false);

    try {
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

      if (config.fileType === 'pdf') {
        const { parsePDFStatement, convertPDFToCSV } = await import('@/services/pdfParser');
        const pdfData = await parsePDFStatement(file);
        csvData = convertPDFToCSV(pdfData);
      } else {
        if (config.hasHeaders === false) {
          const { parseCSVCanada } = await import('@/services/fileParser');
          csvData = await parseCSVCanada(file);
        } else {
          const { parseCSVFrench } = await import('@/services/fileParser');
          csvData = await parseCSVFrench(file);
        }
      }

      const { applyColumnMapping } = await import('@/services/fileParser');
      const parsedTransactions = applyColumnMapping(csvData.rows, config.columnMapping);

      const { processUpload } = await import('@/lib/actions/upload-actions');
      await processUpload({
        accountId: account.id,
        transactions: parsedTransactions,
        currency: account.currency,
        columnMapping: config.columnMapping,
      });

      // Refresh data
      const [accountsData, transactionsData] = await Promise.all([
        getAccounts(),
        getTransactions(accountId),
      ]);
      setAccounts(accountsData);
      setTransactions(transactionsData);
      setAccount(accountsData.find(a => a.id === accountId) || null);


      setUploadSuccess(true);
      setTimeout(() => setUploadSuccess(false), 5000);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Upload failed. Please try again.';
      setUploadError(errorMessage);
      console.error('Upload failed:', error);
    }
  };

  const { getAccountConfigKey, getAccountUploadConfig } = require('@/lib/account-upload-configs');
  const configKey = getAccountConfigKey(account.name);
  const config = configKey ? getAccountUploadConfig(configKey) : null;
  const fileType = config?.fileType || 'csv';


  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{account.name}</h1>
          <p className="text-zinc-500 mt-1">
            {account.bankName} • {account.accountNumber}
          </p>
        </div>
        <CurrencySelector
          selectedCurrency={baseCurrency}
          onCurrencyChange={setBaseCurrency}
        />
      </div>

      {/* Upload Section */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Upload Statement</h2>

        {uploadSuccess && (
          <div className="mb-4 p-4 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-green-600 dark:text-green-400 font-medium">Upload successful!</p>
              <p className="text-green-600 dark:text-green-400 text-sm">Your transactions have been imported and categorized.</p>
            </div>
          </div>
        )}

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
          accountName={account.name}
          accountId={account.id}
          currency={account.currency}
          fileType={fileType}
          onFileSelect={(file) => handleFileUpload(file)}
        />
      </div>

      {/* Stats Cards */}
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
          change=""
          changeType="neutral"
          icon={Receipt}
        />
      </div>

      {/* Transaction Table with Tabs */}
      <AccountView
        transactions={transactions}
        accounts={accounts}
        baseCurrency={stats.currency}
      />
    </div>
  );
}
