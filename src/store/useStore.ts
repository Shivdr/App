'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Transaction, Budget, Investment, Bill, SplitGroup, SplitExpense, Goal, User } from '@/types';
import { generateId } from '@/lib/utils';

interface AppState {
  // User
  user: User | null;
  setUser: (user: User | null) => void;
  updateUser: (data: Partial<User>) => void;

  // Transactions
  transactions: Transaction[];
  addTransaction: (transaction: Omit<Transaction, 'id' | 'createdAt'>) => void;
  updateTransaction: (id: string, data: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;

  // Budgets
  budgets: Budget[];
  addBudget: (budget: Omit<Budget, 'id' | 'createdAt' | 'spent'>) => void;
  updateBudget: (id: string, data: Partial<Budget>) => void;
  deleteBudget: (id: string) => void;

  // Investments
  investments: Investment[];
  addInvestment: (investment: Omit<Investment, 'id' | 'createdAt'>) => void;
  updateInvestment: (id: string, data: Partial<Investment>) => void;
  deleteInvestment: (id: string) => void;

  // Bills
  bills: Bill[];
  addBill: (bill: Omit<Bill, 'id' | 'createdAt'>) => void;
  updateBill: (id: string, data: Partial<Bill>) => void;
  deleteBill: (id: string) => void;
  markBillPaid: (id: string) => void;

  // Split Groups
  splitGroups: SplitGroup[];
  addSplitGroup: (group: Omit<SplitGroup, 'id' | 'createdAt'>) => void;
  updateSplitGroup: (id: string, data: Partial<SplitGroup>) => void;
  deleteSplitGroup: (id: string) => void;

  // Split Expenses
  splitExpenses: SplitExpense[];
  addSplitExpense: (expense: Omit<SplitExpense, 'id' | 'createdAt'>) => void;
  updateSplitExpense: (id: string, data: Partial<SplitExpense>) => void;
  deleteSplitExpense: (id: string) => void;

  // Goals
  goals: Goal[];
  addGoal: (goal: Omit<Goal, 'id' | 'createdAt'>) => void;
  updateGoal: (id: string, data: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;
  addToGoal: (id: string, amount: number) => void;

  // UI State
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  theme: 'light' | 'dark' | 'system';
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      // User
      user: null,
      setUser: (user) => set({ user }),
      updateUser: (data) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...data } : null,
        })),

      // Transactions
      transactions: [],
      addTransaction: (transaction) =>
        set((state) => ({
          transactions: [
            {
              ...transaction,
              id: generateId(),
              createdAt: new Date(),
            },
            ...state.transactions,
          ],
        })),
      updateTransaction: (id, data) =>
        set((state) => ({
          transactions: state.transactions.map((t) =>
            t.id === id ? { ...t, ...data } : t
          ),
        })),
      deleteTransaction: (id) =>
        set((state) => ({
          transactions: state.transactions.filter((t) => t.id !== id),
        })),

      // Budgets
      budgets: [],
      addBudget: (budget) =>
        set((state) => ({
          budgets: [
            {
              ...budget,
              id: generateId(),
              spent: 0,
              createdAt: new Date(),
            },
            ...state.budgets,
          ],
        })),
      updateBudget: (id, data) =>
        set((state) => ({
          budgets: state.budgets.map((b) =>
            b.id === id ? { ...b, ...data } : b
          ),
        })),
      deleteBudget: (id) =>
        set((state) => ({
          budgets: state.budgets.filter((b) => b.id !== id),
        })),

      // Investments
      investments: [],
      addInvestment: (investment) =>
        set((state) => ({
          investments: [
            {
              ...investment,
              id: generateId(),
              createdAt: new Date(),
            },
            ...state.investments,
          ],
        })),
      updateInvestment: (id, data) =>
        set((state) => ({
          investments: state.investments.map((i) =>
            i.id === id ? { ...i, ...data } : i
          ),
        })),
      deleteInvestment: (id) =>
        set((state) => ({
          investments: state.investments.filter((i) => i.id !== id),
        })),

      // Bills
      bills: [],
      addBill: (bill) =>
        set((state) => ({
          bills: [
            {
              ...bill,
              id: generateId(),
              createdAt: new Date(),
            },
            ...state.bills,
          ],
        })),
      updateBill: (id, data) =>
        set((state) => ({
          bills: state.bills.map((b) =>
            b.id === id ? { ...b, ...data } : b
          ),
        })),
      deleteBill: (id) =>
        set((state) => ({
          bills: state.bills.filter((b) => b.id !== id),
        })),
      markBillPaid: (id) =>
        set((state) => ({
          bills: state.bills.map((b) =>
            b.id === id ? { ...b, isPaid: true, lastPaidDate: new Date() } : b
          ),
        })),

      // Split Groups
      splitGroups: [],
      addSplitGroup: (group) =>
        set((state) => ({
          splitGroups: [
            {
              ...group,
              id: generateId(),
              createdAt: new Date(),
            },
            ...state.splitGroups,
          ],
        })),
      updateSplitGroup: (id, data) =>
        set((state) => ({
          splitGroups: state.splitGroups.map((g) =>
            g.id === id ? { ...g, ...data } : g
          ),
        })),
      deleteSplitGroup: (id) =>
        set((state) => ({
          splitGroups: state.splitGroups.filter((g) => g.id !== id),
        })),

      // Split Expenses
      splitExpenses: [],
      addSplitExpense: (expense) =>
        set((state) => ({
          splitExpenses: [
            {
              ...expense,
              id: generateId(),
              createdAt: new Date(),
            },
            ...state.splitExpenses,
          ],
        })),
      updateSplitExpense: (id, data) =>
        set((state) => ({
          splitExpenses: state.splitExpenses.map((e) =>
            e.id === id ? { ...e, ...data } : e
          ),
        })),
      deleteSplitExpense: (id) =>
        set((state) => ({
          splitExpenses: state.splitExpenses.filter((e) => e.id !== id),
        })),

      // Goals
      goals: [],
      addGoal: (goal) =>
        set((state) => ({
          goals: [
            {
              ...goal,
              id: generateId(),
              createdAt: new Date(),
            },
            ...state.goals,
          ],
        })),
      updateGoal: (id, data) =>
        set((state) => ({
          goals: state.goals.map((g) =>
            g.id === id ? { ...g, ...data } : g
          ),
        })),
      deleteGoal: (id) =>
        set((state) => ({
          goals: state.goals.filter((g) => g.id !== id),
        })),
      addToGoal: (id, amount) =>
        set((state) => ({
          goals: state.goals.map((g) =>
            g.id === id ? { ...g, savedAmount: g.savedAmount + amount } : g
          ),
        })),

      // UI State
      sidebarOpen: true,
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      theme: 'system',
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: 'dhansathi-storage',
      partialize: (state) => ({
        user: state.user,
        transactions: state.transactions,
        budgets: state.budgets,
        investments: state.investments,
        bills: state.bills,
        splitGroups: state.splitGroups,
        splitExpenses: state.splitExpenses,
        goals: state.goals,
        theme: state.theme,
      }),
    }
  )
);
