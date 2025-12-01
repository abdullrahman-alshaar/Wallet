import { Category, TransactionType } from './types';
import { 
  ShoppingBag, Coffee, Home, Car, Zap, Smartphone, 
  Briefcase, DollarSign, Gift, HeartPulse, GraduationCap, 
  Plane, Utensils, ArrowRightLeft
} from 'lucide-react';

export const DEFAULT_EXCHANGE_RATE = 14000; // Example 1 USD = 14000 SYP

export const EXPENSE_CATEGORIES: Category[] = [
  { id: 'e1', name: 'Food', icon: 'Utensils', color: '#EF4444', type: TransactionType.EXPENSE },
  { id: 'e2', name: 'Transport', icon: 'Car', color: '#F59E0B', type: TransactionType.EXPENSE },
  { id: 'e3', name: 'Shopping', icon: 'ShoppingBag', color: '#10B981', type: TransactionType.EXPENSE },
  { id: 'e4', name: 'Home', icon: 'Home', color: '#3B82F6', type: TransactionType.EXPENSE },
  { id: 'e5', name: 'Bills', icon: 'Zap', color: '#6366F1', type: TransactionType.EXPENSE },
  { id: 'e6', name: 'Health', icon: 'HeartPulse', color: '#EC4899', type: TransactionType.EXPENSE },
  { id: 'e7', name: 'Travel', icon: 'Plane', color: '#8B5CF6', type: TransactionType.EXPENSE },
  { id: 'e8', name: 'Education', icon: 'GraduationCap', color: '#06B6D4', type: TransactionType.EXPENSE },
  { id: 'exchange-exp', name: 'Exchange', icon: 'ArrowRightLeft', color: '#64748B', type: TransactionType.EXPENSE },
];

export const INCOME_CATEGORIES: Category[] = [
  { id: 'i1', name: 'Salary', icon: 'Briefcase', color: '#10B981', type: TransactionType.INCOME },
  { id: 'i2', name: 'Freelance', icon: 'Smartphone', color: '#3B82F6', type: TransactionType.INCOME },
  { id: 'i3', name: 'Investments', icon: 'DollarSign', color: '#8B5CF6', type: TransactionType.INCOME },
  { id: 'i4', name: 'Gifts', icon: 'Gift', color: '#F472B6', type: TransactionType.INCOME },
  { id: 'exchange-inc', name: 'Exchange', icon: 'ArrowRightLeft', color: '#64748B', type: TransactionType.INCOME },
];

export const ICON_MAP: Record<string, any> = {
  ShoppingBag, Coffee, Home, Car, Zap, Smartphone, 
  Briefcase, DollarSign, Gift, HeartPulse, GraduationCap, 
  Plane, Utensils, ArrowRightLeft
};

export const CATEGORY_COLORS = [
  '#EF4444', '#F97316', '#F59E0B', '#84CC16', '#10B981', '#14B8A6',
  '#06B6D4', '#3B82F6', '#6366F1', '#8B5CF6', '#EC4899', '#64748B'
];