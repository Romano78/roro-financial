'use server';

import { ParsedTransaction, ColumnMapping } from '@/services/fileParser';
import { Currency } from '@/types/account';
import { saveColumnMapping, saveTransactions, updateAccountBalance, getCategories } from '@/lib/supabase/queries';
import { categorizeTransaction } from '@/lib/openai';

interface ProcessUploadParams {
  accountId: string;
  transactions: ParsedTransaction[];
  currency: Currency;
  columnMapping: ColumnMapping;
}

export async function processUpload({
  accountId,
  transactions,
  currency,
  columnMapping,
}: ProcessUploadParams) {
  try {
    await saveColumnMapping({
      accountId,
      dateColumn: columnMapping.dateColumn,
      descriptionColumn: columnMapping.descriptionColumn,
      amountColumn: columnMapping.amountColumn,
      debitColumn: columnMapping.debitColumn,
      creditColumn: columnMapping.creditColumn,
      balanceColumn: columnMapping.balanceColumn,
      typeColumn: columnMapping.typeColumn,
      referenceColumn: columnMapping.referenceColumn,
      dateFormat: columnMapping.dateFormat,
      decimalSeparator: columnMapping.decimalSeparator,
      hasHeaderRow: true,
    });

    const categories = await getCategories();

    const transactionsWithCategories = await Promise.all(
      transactions.map(async (transaction) => {
        let categoryId: string | undefined;

        try {
          // AI categorization first
          const categoryName = await categorizeTransaction(
            transaction.description,
            transaction.debit,
            transaction.credit
          );
          
          const category = categories.find(c => c.name.toLowerCase() === categoryName.toLowerCase());
          categoryId = category?.id;
          
          // Fallback to Other if category not found
          if (!categoryId) {
            const otherCategory = categories.find(c => c.name === 'Other');
            categoryId = otherCategory?.id;
          }
        } catch (error) {
          console.error('Error categorizing transaction:', error);
          const otherCategory = categories.find(c => c.name === 'Other');
          categoryId = otherCategory?.id;
        }

        return {
          date: transaction.date,
          description: transaction.description,
          debit: transaction.debit,
          credit: transaction.credit,
          currency,
          balance: transaction.balance,
          transactionType: transaction.transactionType,
          referenceNumber: transaction.referenceNumber,
          categoryId,
        };
      })
    );

    await saveTransactions(accountId, transactionsWithCategories);

    const latestBalance = transactions
      .filter(t => t.balance !== undefined)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0]?.balance;

    if (latestBalance !== undefined) {
      await updateAccountBalance(accountId, latestBalance);
    } else {
      // Calculate balance from debit/credit if no balance column
      const calculatedBalance = transactions.reduce((sum, t) => {
        const credit = t.credit || 0;
        const debit = t.debit || 0;
        return sum + credit - debit;
      }, 0);
      await updateAccountBalance(accountId, calculatedBalance);
    }

    return {
      success: true,
      message: `Successfully processed ${transactions.length} transactions`,
    };
  } catch (error) {
    console.error('Error processing upload:', JSON.stringify(error, null, 2));
    const errorMsg = error instanceof Error ? error.message : JSON.stringify(error);
    throw new Error(`Failed to process upload: ${errorMsg}`);
  }
}
