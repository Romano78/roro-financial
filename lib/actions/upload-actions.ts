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
          // const categoryName = await categorizeTransaction(
          //   transaction.description,
          //   transaction.amount
          // );

          // const matchedCategory = categories.find(
          //   c => c.name.toLowerCase() === categoryName.toLowerCase()
          // );

          const matchedCategory = null;

          if (matchedCategory) {
            categoryId = matchedCategory.id;
          } else {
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
          amount: transaction.amount,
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
      const calculatedBalance = transactions.reduce((sum, t) => sum + t.amount, 0);
      await updateAccountBalance(accountId, calculatedBalance);
    }

    return {
      success: true,
      message: `Successfully processed ${transactions.length} transactions`,
    };
  } catch (error) {
    console.error('Error processing upload:', error);
    throw new Error('Failed to process upload');
  }
}
