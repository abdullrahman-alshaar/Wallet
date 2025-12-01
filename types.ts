export enum Currency {
  USD = 'USD',
  SYP = 'SYP',
}

export enum TransactionType {
  INCOME = 'INCOME',
  EXPENSE = 'EXPENSE',
}

export interface Category {
  id: string;
  name: string;
  icon: string; // Lucide icon name
  color: string;
  type: TransactionType;
}

export interface Transaction {
  id: string;
  amount: number;
  currency: Currency;
  categoryId: string;
  date: Date; // ISO string in storage, Date object in runtime
  description?: string;
  type: TransactionType;
}

export interface AppState {
  transactions: Transaction[];
  exchangeRate: number; // 1 USD = X SYP
}

export interface ChartDataPoint {
  name: string;
  value: number; // Converted to base currency
  color: string;
  percentage: number;
}
