import { parseCSVRaw, applyColumnMapping, ColumnMapping } from '@/services/fileParser';
import { getColumnMapping } from '@/lib/supabase/queries';
import { BankAccount } from '@/types/account';

export async function handleCSVFileUpload(
    file: File,
    accountId: string,
    accounts: BankAccount[]
) {
    const csvData = await parseCSVRaw(file);

    const existingMapping = await getColumnMapping(accountId);
    const account = accounts.find(a => a.id === accountId);

    if (!account) {
        throw new Error('Account not found');
    }

    let shouldShowMapper = true;
    let parsedTransactions = null;
    let mapping: ColumnMapping | null = null;

    if (existingMapping) {
        mapping = {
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

        parsedTransactions = applyColumnMapping(csvData.rows, mapping);
        shouldShowMapper = false;
    }

    return {
        csvData,
        mapping,
        parsedTransactions,
        shouldShowMapper,
    };
}

export function validateUploadFile(file: File, expectedType: 'csv' | 'pdf'): string | null {
    const extension = file.name.split('.').pop()?.toLowerCase();

    if (extension !== expectedType) {
        return `Please upload a ${expectedType.toUpperCase()} file`;
    }

    const maxSize = 10 * 1024 * 1024; // 10MB (increased for PDFs)
    if (file.size > maxSize) {
        return 'File size must be less than 10MB';
    }

    return null;
}

// Legacy function for backwards compatibility
export function validateCSVFile(file: File): string | null {
    return validateUploadFile(file, 'csv');
}
