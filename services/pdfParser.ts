import * as pdfjsLib from 'pdfjs-dist';

// Configure PDF.js worker - use local worker from node_modules
if (typeof window !== 'undefined') {
  pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url
  ).toString();
}

export interface PDFTransactionData {
  date: string;
  description: string;
  deposits: string;
  withdrawals: string;
  balance: string;
}

/**
 * Parse bank PDF statement (supports both US and Canadian formats)
 */
export async function parsePDFStatement(file: File): Promise<PDFTransactionData[]> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

    let fullText = '';

    // Extract text from all pages with proper line breaks
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      
      // Group text items by Y position to preserve lines
      let lastY = -1;
      let currentLine = '';
      
      for (const item of textContent.items) {
        const textItem = item as any;
        const y = textItem.transform[5]; // Y position
        
        // If Y position changed significantly, we're on a new line
        if (lastY !== -1 && Math.abs(y - lastY) > 5) {
          fullText += currentLine.trim() + '\n';
          currentLine = '';
        }
        
        currentLine += textItem.str + ' ';
        lastY = y;
      }
      
      // Add the last line
      if (currentLine.trim()) {
        fullText += currentLine.trim() + '\n';
      }
    }

    console.log('Extracted PDF text (first 1000 chars):', fullText.substring(0, 1000));
    console.log('Total text length:', fullText.length);

    // Detect format and parse accordingly
    if (fullText.includes('Retrait') || fullText.includes('Dépôt') || fullText.includes('DESJARDINS')) {
      console.log('Detected Canadian Desjardins format');
      const transactions = parseCanadianBankTransactions(fullText);
      console.log('Parsed transactions:', transactions.length);
      return transactions;
    } else {
      console.log('Detected US bank format');
      const transactions = parseUSBankTransactions(fullText);
      return transactions;
    }
  } catch (error) {
    console.error('PDF parsing error:', error);
    throw new Error('Failed to parse PDF file');
  }
}

/**
 * Parse Canadian Desjardins bank transaction text
 * Format: Date | Code | Description | Frais | Retrait | Dépôt | Solde
 */
function parseCanadianBankTransactions(text: string): PDFTransactionData[] {
  const transactions: PDFTransactionData[] = [];

  // Split into lines
  const lines = text.split('\n');
  
  // Find where the transaction table starts (look for "Date" header or first transaction)
  let startIndex = 0;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    // Skip until we find a line that looks like a transaction (starts with date pattern)
    // and is after the header section
    if (line.match(/^\d{1,2}\s+[A-Z]{3}\s+[A-Z]{2,4}\s+/)) {
      startIndex = i;
      break;
    }
  }
  
  console.log(`Starting transaction parsing at line ${startIndex}`);

  for (let i = startIndex; i < lines.length; i++) {
    const line = lines[i].trim();
    
    // Skip empty lines and header lines
    if (!line || line.includes('Date') || line.includes('Code') || line.includes('Description')) {
      continue;
    }

    // Match date pattern: DD MMM (e.g., "1 DEC", "12 DEC")
    const dateMatch = line.match(/^(\d{1,2}\s+[A-Z]{3})/);
    if (!dateMatch) continue;

    const dateStr = dateMatch[1];

    // Extract rest of line after date
    let restOfLine = line.substring(dateMatch[0].length).trim();

    // Skip code (next word after date, e.g., "VMW", "ACH", "PWW", "DI")
    const codeParts = restOfLine.split(/\s+/);
    if (codeParts.length < 2) continue;

    const code = codeParts[0];
    restOfLine = codeParts.slice(1).join(' ');

    // Extract amounts (numbers with optional spaces as thousands separator)
    const amountPattern = /(\d{1,3}(?:\s\d{3})*\.\d{2})/g;
    const amounts = restOfLine.match(amountPattern) || [];

    // Extract description (everything before the first amount)
    let description = restOfLine;
    if (amounts.length > 0 && amounts[0]) {
      const firstAmountIndex = restOfLine.indexOf(amounts[0]);
      if (firstAmountIndex >= 0) {
        description = restOfLine.substring(0, firstAmountIndex).trim();
      }
    }

    // Parse amounts based on position
    // Format: Frais | Retrait | Dépôt | Solde
    let withdrawals = '';
    let deposits = '';
    let balance = '';

    if (amounts.length >= 2) {
      // Last amount is always balance
      balance = amounts[amounts.length - 1].replace(/\s/g, '');

      // Second to last could be withdrawal or deposit
      // Check if there are 3+ amounts (Frais, Retrait/Dépôt, Solde)
      if (amounts.length >= 3) {
        // Middle amount is withdrawal or deposit
        const middleAmount = amounts[amounts.length - 2].replace(/\s/g, '');
        // Heuristic: if description contains deposit keywords, it's a deposit
        if (description.toLowerCase().includes('virement') || description.toLowerCase().includes('solde')) {
          deposits = middleAmount;
        } else {
          withdrawals = middleAmount;
        }
      } else {
        // Only 2 amounts: withdrawal/deposit and balance
        const amount = amounts[0]?.replace(/\s/g, '') || '';
        if (amount && (description.toLowerCase().includes('virement') || description.toLowerCase().includes('solde'))) {
          deposits = amount;
        } else if (amount) {
          withdrawals = amount;
        }
      }
    } else if (amounts.length === 1 && amounts[0]) {
      balance = amounts[0].replace(/\s/g, '');
    }

    // Add current year to date
    const currentYear = new Date().getFullYear();
    const fullDate = `${dateStr} ${currentYear}`;

    transactions.push({
      date: fullDate,
      description: description || code,
      deposits,
      withdrawals,
      balance,
    });
  }

  return transactions;
}

/**
 * Parse US bank transaction text
 * Format: MM/DD Description Amount Amount Balance
 */
function parseUSBankTransactions(text: string): PDFTransactionData[] {
  const transactions: PDFTransactionData[] = [];

  // Split into lines and look for transaction patterns
  const lines = text.split('\n');

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    // Match date pattern MM/DD
    const dateMatch = line.match(/^(\d{1,2}\/\d{1,2})/);
    if (!dateMatch) continue;

    const date = dateMatch[1];

    // Extract rest of line after date
    const restOfLine = line.substring(dateMatch[0].length).trim();

    // Try to extract amounts (look for numbers with decimals at the end)
    const amountPattern = /(\d{1,3}(?:,\d{3})*\.\d{2})/g;
    const amounts = restOfLine.match(amountPattern) || [];

    if (amounts.length < 1) continue;

    // Extract description (everything before the first amount)
    const firstAmount = amounts[0] || '';
    const firstAmountIndex = restOfLine.indexOf(firstAmount);
    const description = firstAmountIndex >= 0
      ? restOfLine.substring(0, firstAmountIndex).trim()
      : restOfLine.trim();

    // Determine deposits, withdrawals, and balance
    let deposits = '';
    let withdrawals = '';
    let balance = '';

    if (amounts.length === 1) {
      // Only one amount - could be withdrawal or balance
      balance = amounts[0] || '';
    } else if (amounts.length === 2) {
      // Two amounts - withdrawal and balance
      withdrawals = amounts[0] || '';
      balance = amounts[1] || '';
    } else if (amounts.length >= 3) {
      // Three or more amounts - deposits, withdrawals, balance
      deposits = amounts[0] || '';
      withdrawals = amounts[1] || '';
      balance = amounts[2] || '';
    }

    // Add current year to date (assuming current year)
    const currentYear = new Date().getFullYear();
    const fullDate = `${date}/${currentYear}`;

    transactions.push({
      date: fullDate,
      description,
      deposits,
      withdrawals,
      balance,
    });
  }

  return transactions;
}

/**
 * Convert PDF transaction data to CSV-like format
 */
export function convertPDFToCSV(pdfData: PDFTransactionData[]): {
  headers: string[];
  rows: Record<string, string>[];
} {
  const headers = ['Date', 'Description', 'Deposits', 'Withdrawals', 'Balance'];

  const rows = pdfData.map(transaction => ({
    'Date': transaction.date,
    'Description': transaction.description,
    'Deposits': transaction.deposits,
    'Withdrawals': transaction.withdrawals,
    'Balance': transaction.balance,
  }));

  return { headers, rows };
}
