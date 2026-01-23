'use client';

import { useState, useEffect } from 'react';
import { Upload, ArrowRight, CheckCircle, AlertCircle } from 'lucide-react';
import { parseCSVRaw, applyColumnMapping, ColumnMapping, RawCSVData, ParsedTransaction } from '@/services/fileParser';
import { getColumnMapping, getAccounts } from '@/lib/supabase/queries';
import { processUpload } from '@/lib/actions/upload-actions';
import { useRouter } from 'next/navigation';
import { BankAccount } from '@/types/account';
import { ColumnMapper } from '@/components/upload/column-mapper';
import { TransactionPreview } from '@/components/upload/transaction-preview';

type UploadStep = 'select' | 'map' | 'preview' | 'processing' | 'complete';

export default function UploadPage() {
  const router = useRouter();
  const [step, setStep] = useState<UploadStep>('select');
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [selectedAccountId, setSelectedAccountId] = useState<string>('');
  const [file, setFile] = useState<File | null>(null);
  const [csvData, setCsvData] = useState<RawCSVData | null>(null);
  const [columnMapping, setColumnMapping] = useState<ColumnMapping | null>(null);
  const [parsedTransactions, setParsedTransactions] = useState<ParsedTransaction[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  useEffect(() => {
    async function fetchAccounts() {
      try {
        const data = await getAccounts();
        setAccounts(data);
        if (data.length > 0) {
          setSelectedAccountId(data[0].id);
        }
      } catch (error) {
        console.error('Error fetching accounts:', error);
        setError('Failed to load accounts');
      }
    }
    fetchAccounts();
  }, []);

  const handleFileSelect = async (selectedFile: File) => {
    try {
      setError(null);
      setFile(selectedFile);
      
      const data = await parseCSVRaw(selectedFile);
      setCsvData(data);
      
      if (!selectedAccountId) {
        setError('Please select an account');
        return;
      }
      
      const existingMapping = await getColumnMapping(selectedAccountId);
      const account = accounts.find(a => a.id === selectedAccountId);
      
      if (existingMapping && account) {
        const mapping: ColumnMapping = {
          dateColumn: existingMapping.dateColumn,
          descriptionColumn: existingMapping.descriptionColumn,
          amountColumn: existingMapping.amountColumn || undefined,
          debitColumn: existingMapping.debitColumn || undefined,
          creditColumn: existingMapping.creditColumn || undefined,
          balanceColumn: existingMapping.balanceColumn || undefined,
          typeColumn: existingMapping.typeColumn || undefined,
          referenceColumn: existingMapping.referenceColumn || undefined,
          dateFormat: existingMapping.dateFormat,
          decimalSeparator: existingMapping.decimalSeparator as '.' | ',',
        };
        setColumnMapping(mapping);
        
        const transactions = applyColumnMapping(data.rows, mapping, account.currency);
        setParsedTransactions(transactions);
        setStep('preview');
      } else {
        setStep('map');
      }
    } catch (err) {
      console.error('Error parsing CSV:', err);
      setError('Failed to parse CSV file. Please check the file format.');
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.name.endsWith('.csv')) {
        handleFileSelect(file);
      } else {
        setError('Please upload a CSV file');
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files[0]);
    }
  };

  const handleMappingComplete = (mapping: ColumnMapping) => {
    if (!csvData) return;
    
    const account = accounts.find(a => a.id === selectedAccountId);
    if (!account) return;
    
    setColumnMapping(mapping);
    const transactions = applyColumnMapping(csvData.rows, mapping, account.currency);
    setParsedTransactions(transactions);
    setStep('preview');
  };

  const handleConfirmUpload = async () => {
    if (!columnMapping || !file) return;
    
    const account = accounts.find(a => a.id === selectedAccountId);
    if (!account) return;
    
    try {
      setStep('processing');
      
      await processUpload({
        accountId: account.id,
        transactions: parsedTransactions,
        currency: account.currency,
        columnMapping,
        fileName: file.name,
      });
      
      setStep('complete');
    } catch (err) {
      console.error('Error processing upload:', err);
      setError('Failed to process transactions. Please try again.');
      setStep('preview');
    }
  };

  const handleReset = () => {
    setStep('select');
    setFile(null);
    setCsvData(null);
    setColumnMapping(null);
    setParsedTransactions([]);
    setError(null);
  };

  const selectedAccount = accounts.find(a => a.id === selectedAccountId);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-900 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Upload Bank Statement</h1>
          <p className="text-zinc-500">
            Upload your CSV statement and we'll automatically categorize your transactions
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <p className="text-red-600 dark:text-red-400">{error}</p>
          </div>
        )}

        {step === 'select' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-zinc-950 rounded-lg border p-6">
              <label className="block text-sm font-medium mb-2">Select Account</label>
              <select
                value={selectedAccountId}
                onChange={(e) => setSelectedAccountId(e.target.value)}
                className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-900"
              >
                {accounts.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.name} ({account.currency})
                  </option>
                ))}
              </select>
            </div>

            <div className="bg-white dark:bg-zinc-950 rounded-lg border p-8">
              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
                  dragActive
                    ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950'
                    : 'border-zinc-300 dark:border-zinc-700'
                }`}
              >
                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 bg-indigo-100 dark:bg-indigo-950 rounded-full flex items-center justify-center mb-4">
                    <Upload className="w-8 h-8 text-indigo-600" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">Upload CSV File</h3>
                  <p className="text-zinc-500 mb-4">
                    Drag and drop your CSV file here, or click to browse
                  </p>
                  <label className="cursor-pointer">
                    <input
                      type="file"
                      accept=".csv"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <span className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors inline-block">
                      Select File
                    </span>
                  </label>
                  <p className="text-xs text-zinc-400 mt-4">
                    CSV files only, maximum 5MB
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 'map' && csvData && (
          <ColumnMapper
            headers={csvData.headers}
            preview={csvData.preview}
            onComplete={handleMappingComplete}
            onBack={handleReset}
          />
        )}

        {step === 'preview' && selectedAccount && (
          <TransactionPreview
            transactions={parsedTransactions}
            currency={selectedAccount.currency}
            onConfirm={handleConfirmUpload}
            onBack={() => setStep('map')}
          />
        )}

        {step === 'processing' && (
          <div className="bg-white dark:bg-zinc-950 rounded-lg border p-12 text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-600 mx-auto mb-4"></div>
            <h3 className="text-xl font-semibold mb-2">Processing Transactions</h3>
            <p className="text-zinc-500">Categorizing with AI and saving to database...</p>
          </div>
        )}

        {step === 'complete' && (
          <div className="bg-white dark:bg-zinc-950 rounded-lg border p-12 text-center">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-950 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Upload Complete!</h3>
            <p className="text-zinc-500 mb-6">
              Successfully processed {parsedTransactions.length} transactions
            </p>
            <div className="flex gap-4 justify-center">
              <button
                onClick={handleReset}
                className="px-6 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors"
              >
                Upload Another
              </button>
              <button
                onClick={() => router.push('/')}
                className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Go to Dashboard
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
