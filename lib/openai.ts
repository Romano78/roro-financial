import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function categorizeTransaction(description: string, amount: number): Promise<string> {

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are a financial transaction categorizer. Categorize transactions into one of these categories:
- Groceries
- Dining & Restaurants
- Transportation
- Utilities
- Entertainment
- Shopping
- Healthcare
- Travel
- Income
- Transfers
- Other

Return only the category name, nothing else.`,
        },
        {
          role: 'user',
          content: `Categorize this transaction: "${description}" with amount ${amount}`,
        },
      ],
      temperature: 0.3,
      max_tokens: 20,
    });

    console.log(response, 'Response')

    return response.choices[0]?.message?.content?.trim() || 'Other';
  } catch (error) {
    console.error('Error categorizing transaction:', error);
    return 'Other';
  }
}

export async function generateFinancialInsights(
  transactions: Array<{ description: string; amount: number; category: string; date: Date }>
): Promise<string> {
  try {
    const summary = {
      totalTransactions: transactions.length,
      categories: transactions.reduce((acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + t.amount;
        return acc;
      }, {} as Record<string, number>),
      totalSpent: transactions.reduce((sum, t) => sum + (t.amount < 0 ? Math.abs(t.amount) : 0), 0),
      totalIncome: transactions.reduce((sum, t) => sum + (t.amount > 0 ? t.amount : 0), 0),
    };

    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: `You are a personal finance advisor. Analyze the user's spending patterns and provide actionable insights and recommendations. Be concise, friendly, and helpful.`,
        },
        {
          role: 'user',
          content: `Analyze my financial data and provide insights:\n${JSON.stringify(summary, null, 2)}`,
        },
      ],
      temperature: 0.7,
      max_tokens: 500,
    });

    return response.choices[0]?.message?.content || 'Unable to generate insights at this time.';
  } catch (error) {
    console.error('Error generating insights:', error);
    return 'Unable to generate insights at this time. Please try again later.';
  }
}
