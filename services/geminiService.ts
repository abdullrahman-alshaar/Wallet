import { GoogleGenAI } from "@google/genai";
import { Transaction, Currency, Category } from '../types';

export const getFinancialAdvice = async (
  transactions: Transaction[],
  categories: Category[],
  exchangeRate: number,
  userQuery: string
): Promise<string> => {
  if (!process.env.API_KEY) {
    return "API Key is missing. Please configure your environment.";
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // Prepare context data
  const categoryMap = new Map(categories.map(c => [c.id, c.name]));
  
  const formattedTransactions = transactions.map(t => ({
    date: t.date.toISOString().split('T')[0],
    type: t.type,
    amount: t.amount,
    currency: t.currency,
    category: categoryMap.get(t.categoryId) || 'Unknown',
    description: t.description
  }));

  const prompt = `
    You are a financial advisor for a user living in Syria using a dual-currency system (USD and Syrian Pounds - SYP).
    Current Exchange Rate used in app: 1 USD = ${exchangeRate} SYP.
    
    Here is the transaction history for the selected period:
    ${JSON.stringify(formattedTransactions)}

    User Question: "${userQuery}"

    Please provide a helpful, concise, and encouraging response. 
    If calculating totals, convert everything to USD for a baseline comparison, or keep them separate if it makes more sense for the local context.
    Keep the tone friendly and minimalist.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    return response.text || "I couldn't generate a response at this time.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Sorry, I encountered an error analyzing your finances.";
  }
};
