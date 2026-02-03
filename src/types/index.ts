export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  currency: string;
  language: 'en' | 'hi';
  createdAt: Date;
}

export interface Transaction {
  id: string;
  userId: string;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  subcategory?: string;
  description: string;
  date: Date;
  paymentMethod: 'upi' | 'card' | 'cash' | 'netbanking' | 'wallet';
  tags?: string[];
  isRecurring?: boolean;
  recurringFrequency?: 'daily' | 'weekly' | 'monthly' | 'yearly';
  attachments?: string[];
  createdAt: Date;
}

export interface Budget {
  id: string;
  userId: string;
  name: string;
  category: string;
  amount: number;
  spent: number;
  period: 'weekly' | 'monthly' | 'yearly' | 'custom';
  startDate: Date;
  endDate?: Date;
  alerts: boolean;
  alertThreshold: number;
  color: string;
  createdAt: Date;
}

export interface Investment {
  id: string;
  userId: string;
  type: 'mutual_fund' | 'stocks' | 'fd' | 'ppf' | 'nps' | 'gold' | 'real_estate' | 'crypto' | 'other';
  name: string;
  investedAmount: number;
  currentValue: number;
  units?: number;
  nav?: number;
  purchaseDate: Date;
  maturityDate?: Date;
  expectedReturns?: number;
  notes?: string;
  createdAt: Date;
}

export interface Bill {
  id: string;
  userId: string;
  name: string;
  category: 'electricity' | 'water' | 'gas' | 'internet' | 'mobile' | 'rent' | 'emi' | 'insurance' | 'subscription' | 'other';
  amount: number;
  dueDate: Date;
  frequency: 'one-time' | 'monthly' | 'quarterly' | 'yearly';
  autopay: boolean;
  reminder: boolean;
  reminderDays: number;
  isPaid: boolean;
  lastPaidDate?: Date;
  provider?: string;
  accountNumber?: string;
  notes?: string;
  createdAt: Date;
}

export interface SplitGroup {
  id: string;
  name: string;
  description?: string;
  members: SplitMember[];
  createdBy: string;
  createdAt: Date;
}

export interface SplitMember {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  avatar?: string;
}

export interface SplitExpense {
  id: string;
  groupId: string;
  description: string;
  amount: number;
  paidBy: string;
  splitType: 'equal' | 'percentage' | 'exact' | 'shares';
  splits: SplitShare[];
  date: Date;
  category?: string;
  notes?: string;
  createdAt: Date;
}

export interface SplitShare {
  memberId: string;
  amount: number;
  percentage?: number;
  shares?: number;
  isPaid: boolean;
}

export interface Goal {
  id: string;
  userId: string;
  name: string;
  targetAmount: number;
  savedAmount: number;
  deadline: Date;
  category: 'emergency' | 'vacation' | 'wedding' | 'home' | 'car' | 'education' | 'retirement' | 'other';
  priority: 'low' | 'medium' | 'high';
  autoSave?: boolean;
  autoSaveAmount?: number;
  autoSaveFrequency?: 'weekly' | 'monthly';
  notes?: string;
  createdAt: Date;
}

export const EXPENSE_CATEGORIES = [
  { id: 'food', name: 'Food & Dining', icon: '🍽️', color: '#ef4444' },
  { id: 'transport', name: 'Transport', icon: '🚗', color: '#f97316' },
  { id: 'shopping', name: 'Shopping', icon: '🛍️', color: '#eab308' },
  { id: 'entertainment', name: 'Entertainment', icon: '🎬', color: '#84cc16' },
  { id: 'bills', name: 'Bills & Utilities', icon: '📄', color: '#22c55e' },
  { id: 'health', name: 'Health', icon: '💊', color: '#14b8a6' },
  { id: 'education', name: 'Education', icon: '📚', color: '#06b6d4' },
  { id: 'travel', name: 'Travel', icon: '✈️', color: '#3b82f6' },
  { id: 'rent', name: 'Rent', icon: '🏠', color: '#6366f1' },
  { id: 'groceries', name: 'Groceries', icon: '🛒', color: '#8b5cf6' },
  { id: 'personal', name: 'Personal Care', icon: '💅', color: '#a855f7' },
  { id: 'gifts', name: 'Gifts & Donations', icon: '🎁', color: '#d946ef' },
  { id: 'investment', name: 'Investments', icon: '📈', color: '#ec4899' },
  { id: 'festival', name: 'Festivals', icon: '🪔', color: '#f43f5e' },
  { id: 'other', name: 'Other', icon: '📦', color: '#64748b' },
] as const;

export const INCOME_CATEGORIES = [
  { id: 'salary', name: 'Salary', icon: '💰', color: '#22c55e' },
  { id: 'freelance', name: 'Freelance', icon: '💻', color: '#3b82f6' },
  { id: 'business', name: 'Business', icon: '🏢', color: '#8b5cf6' },
  { id: 'investment', name: 'Investment Returns', icon: '📈', color: '#f59e0b' },
  { id: 'rental', name: 'Rental Income', icon: '🏠', color: '#06b6d4' },
  { id: 'gift', name: 'Gifts', icon: '🎁', color: '#ec4899' },
  { id: 'refund', name: 'Refunds', icon: '↩️', color: '#14b8a6' },
  { id: 'other', name: 'Other', icon: '📦', color: '#64748b' },
] as const;

export const INDIAN_FESTIVALS = [
  { name: 'Diwali', month: 10, budgetMultiplier: 3 },
  { name: 'Holi', month: 3, budgetMultiplier: 1.5 },
  { name: 'Dussehra', month: 10, budgetMultiplier: 2 },
  { name: 'Eid', month: 4, budgetMultiplier: 2 },
  { name: 'Christmas', month: 12, budgetMultiplier: 2 },
  { name: 'Raksha Bandhan', month: 8, budgetMultiplier: 1.5 },
  { name: 'Ganesh Chaturthi', month: 9, budgetMultiplier: 1.5 },
  { name: 'Onam', month: 8, budgetMultiplier: 2 },
  { name: 'Pongal', month: 1, budgetMultiplier: 1.5 },
] as const;
