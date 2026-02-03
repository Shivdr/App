'use client';

import { useState, useEffect } from 'react';
import {
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  TrendingUp,
  Wallet,
  Receipt,
  Target,
  Bell,
  ChevronRight,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input, Select } from '@/components/ui/Input';
import { useStore } from '@/store/useStore';
import { formatCurrency, formatDate, calculatePercentage, generateId, getStartOfMonth, getEndOfMonth } from '@/lib/utils';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, Transaction } from '@/types';

// Simple chart component
function SimpleBarChart({ data }: { data: { name: string; value: number; color: string }[] }) {
  const maxValue = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="space-y-3">
      {data.map((item) => (
        <div key={item.name} className="space-y-1">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600 dark:text-gray-400">{item.name}</span>
            <span className="font-medium">{formatCurrency(item.value)}</span>
          </div>
          <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${(item.value / maxValue) * 100}%`,
                backgroundColor: item.color,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function DashboardPage() {
  const { transactions, addTransaction, budgets, bills, goals, user, setUser } = useStore();
  const [showAddModal, setShowAddModal] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Form state
  const [transactionType, setTransactionType] = useState<'income' | 'expense'>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('upi');

  useEffect(() => {
    setMounted(true);
    // Initialize user if not exists
    if (!user) {
      setUser({
        id: generateId(),
        name: 'User',
        email: 'user@example.com',
        currency: 'INR',
        language: 'en',
        createdAt: new Date(),
      });
    }
  }, [user, setUser]);

  // Calculate stats
  const currentMonthStart = getStartOfMonth();
  const currentMonthEnd = getEndOfMonth();

  const currentMonthTransactions = transactions.filter((t) => {
    const date = new Date(t.date);
    return date >= currentMonthStart && date <= currentMonthEnd;
  });

  const totalIncome = currentMonthTransactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = currentMonthTransactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = totalIncome - totalExpenses;
  const savingsRate = totalIncome > 0 ? calculatePercentage(balance, totalIncome) : 0;

  // Category breakdown
  const categoryBreakdown = currentMonthTransactions
    .filter((t) => t.type === 'expense')
    .reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);

  const categoryData = Object.entries(categoryBreakdown)
    .map(([category, value]) => {
      const cat = EXPENSE_CATEGORIES.find((c) => c.id === category);
      return {
        name: cat?.name || category,
        value,
        color: cat?.color || '#64748b',
      };
    })
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  // Recent transactions
  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  // Upcoming bills
  const upcomingBills = bills
    .filter((b) => !b.isPaid)
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, 3);

  // Goals progress
  const activeGoals = goals.slice(0, 3);

  const handleAddTransaction = () => {
    if (!amount || !category) return;

    addTransaction({
      userId: user?.id || '',
      type: transactionType,
      amount: parseFloat(amount),
      category,
      description,
      date: new Date(),
      paymentMethod: paymentMethod as Transaction['paymentMethod'],
    });

    // Reset form
    setAmount('');
    setCategory('');
    setDescription('');
    setShowAddModal(false);
  };

  if (!mounted) {
    return (
      <DashboardLayout>
        <div className="animate-pulse space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 dark:bg-gray-800 rounded-2xl" />
            ))}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout onAddTransaction={() => setShowAddModal(true)}>
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-0">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-indigo-100 text-sm">Total Balance</p>
              <p className="text-3xl font-bold mt-1">{formatCurrency(balance)}</p>
              <p className="text-indigo-200 text-sm mt-2">
                {savingsRate >= 0 ? '+' : ''}{savingsRate}% savings rate
              </p>
            </div>
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <Wallet className="w-6 h-6" />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-500 dark:text-gray-400 text-sm">Income</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                {formatCurrency(totalIncome)}
              </p>
              <div className="flex items-center gap-1 text-green-500 text-sm mt-2">
                <ArrowUpRight className="w-4 h-4" />
                <span>This month</span>
              </div>
            </div>
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-500 dark:text-gray-400 text-sm">Expenses</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                {formatCurrency(totalExpenses)}
              </p>
              <div className="flex items-center gap-1 text-red-500 text-sm mt-2">
                <ArrowDownRight className="w-4 h-4" />
                <span>This month</span>
              </div>
            </div>
            <div className="w-12 h-12 bg-red-100 dark:bg-red-900 rounded-xl flex items-center justify-center">
              <Receipt className="w-6 h-6 text-red-600 dark:text-red-400" />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-500 dark:text-gray-400 text-sm">Active Goals</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                {goals.length}
              </p>
              <div className="flex items-center gap-1 text-indigo-500 text-sm mt-2">
                <Target className="w-4 h-4" />
                <span>In progress</span>
              </div>
            </div>
            <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900 rounded-xl flex items-center justify-center">
              <Target className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            </div>
          </div>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Column - 2 cols */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <Button
                  variant="outline"
                  className="flex-col h-auto py-4 gap-2"
                  onClick={() => {
                    setTransactionType('expense');
                    setShowAddModal(true);
                  }}
                >
                  <ArrowDownRight className="w-5 h-5 text-red-500" />
                  <span>Add Expense</span>
                </Button>
                <Button
                  variant="outline"
                  className="flex-col h-auto py-4 gap-2"
                  onClick={() => {
                    setTransactionType('income');
                    setShowAddModal(true);
                  }}
                >
                  <ArrowUpRight className="w-5 h-5 text-green-500" />
                  <span>Add Income</span>
                </Button>
                <Button variant="outline" className="flex-col h-auto py-4 gap-2">
                  <Target className="w-5 h-5 text-indigo-500" />
                  <span>New Goal</span>
                </Button>
                <Button variant="outline" className="flex-col h-auto py-4 gap-2">
                  <Bell className="w-5 h-5 text-amber-500" />
                  <span>Add Bill</span>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Expense Breakdown */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Expense Breakdown</CardTitle>
              <Button variant="ghost" size="sm">
                View All
                <ChevronRight className="w-4 h-4" />
              </Button>
            </CardHeader>
            <CardContent>
              {categoryData.length > 0 ? (
                <SimpleBarChart data={categoryData} />
              ) : (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  <Receipt className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>No expenses this month</p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-3"
                    onClick={() => {
                      setTransactionType('expense');
                      setShowAddModal(true);
                    }}
                  >
                    <Plus className="w-4 h-4" />
                    Add Expense
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Transactions */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Recent Transactions</CardTitle>
              <Button variant="ghost" size="sm">
                View All
                <ChevronRight className="w-4 h-4" />
              </Button>
            </CardHeader>
            <CardContent>
              {recentTransactions.length > 0 ? (
                <div className="space-y-3">
                  {recentTransactions.map((transaction) => {
                    const category =
                      transaction.type === 'expense'
                        ? EXPENSE_CATEGORIES.find((c) => c.id === transaction.category)
                        : INCOME_CATEGORIES.find((c) => c.id === transaction.category);

                    return (
                      <div
                        key={transaction.id}
                        className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50"
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className="w-10 h-10 rounded-lg flex items-center justify-center text-lg"
                            style={{ backgroundColor: `${category?.color}20` }}
                          >
                            {category?.icon || '💰'}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">
                              {transaction.description || category?.name}
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                              {formatDate(transaction.date)}
                            </p>
                          </div>
                        </div>
                        <p
                          className={`font-semibold ${
                            transaction.type === 'income'
                              ? 'text-green-600 dark:text-green-400'
                              : 'text-red-600 dark:text-red-400'
                          }`}
                        >
                          {transaction.type === 'income' ? '+' : '-'}
                          {formatCurrency(transaction.amount)}
                        </p>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  <Wallet className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>No transactions yet</p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-3"
                    onClick={() => setShowAddModal(true)}
                  >
                    <Plus className="w-4 h-4" />
                    Add Transaction
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Upcoming Bills */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Upcoming Bills</CardTitle>
              <Button variant="ghost" size="sm">
                <Plus className="w-4 h-4" />
              </Button>
            </CardHeader>
            <CardContent>
              {upcomingBills.length > 0 ? (
                <div className="space-y-3">
                  {upcomingBills.map((bill) => (
                    <div
                      key={bill.id}
                      className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50"
                    >
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">{bill.name}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          Due {formatDate(bill.dueDate)}
                        </p>
                      </div>
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {formatCurrency(bill.amount)}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 text-gray-500 dark:text-gray-400">
                  <Bell className="w-10 h-10 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No upcoming bills</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Goals Progress */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Goals Progress</CardTitle>
              <Button variant="ghost" size="sm">
                <Plus className="w-4 h-4" />
              </Button>
            </CardHeader>
            <CardContent>
              {activeGoals.length > 0 ? (
                <div className="space-y-4">
                  {activeGoals.map((goal) => {
                    const progress = calculatePercentage(goal.savedAmount, goal.targetAmount);
                    return (
                      <div key={goal.id} className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="font-medium text-gray-900 dark:text-white">
                            {goal.name}
                          </span>
                          <span className="text-gray-500 dark:text-gray-400">{progress}%</span>
                        </div>
                        <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                            style={{ width: `${Math.min(progress, 100)}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                          <span>{formatCurrency(goal.savedAmount)}</span>
                          <span>{formatCurrency(goal.targetAmount)}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-6 text-gray-500 dark:text-gray-400">
                  <Target className="w-10 h-10 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No goals set</p>
                  <Button variant="outline" size="sm" className="mt-2">
                    Create Goal
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Budget Overview */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Budget Status</CardTitle>
              <Button variant="ghost" size="sm">
                <Plus className="w-4 h-4" />
              </Button>
            </CardHeader>
            <CardContent>
              {budgets.length > 0 ? (
                <div className="space-y-4">
                  {budgets.slice(0, 3).map((budget) => {
                    const spent = categoryBreakdown[budget.category] || 0;
                    const progress = calculatePercentage(spent, budget.amount);
                    const isOverBudget = spent > budget.amount;

                    return (
                      <div key={budget.id} className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="font-medium text-gray-900 dark:text-white">
                            {budget.name}
                          </span>
                          <span
                            className={
                              isOverBudget
                                ? 'text-red-500'
                                : 'text-gray-500 dark:text-gray-400'
                            }
                          >
                            {formatCurrency(spent)} / {formatCurrency(budget.amount)}
                          </span>
                        </div>
                        <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              isOverBudget ? 'bg-red-500' : 'bg-emerald-500'
                            }`}
                            style={{ width: `${Math.min(progress, 100)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-6 text-gray-500 dark:text-gray-400">
                  <Wallet className="w-10 h-10 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No budgets set</p>
                  <Button variant="outline" size="sm" className="mt-2">
                    Create Budget
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Add Transaction Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title={transactionType === 'income' ? 'Add Income' : 'Add Expense'}
        size="md"
      >
        <div className="space-y-4">
          {/* Type Toggle */}
          <div className="flex gap-2 p-1 bg-gray-100 dark:bg-gray-800 rounded-xl">
            <button
              className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
                transactionType === 'expense'
                  ? 'bg-white dark:bg-gray-700 shadow-sm text-red-600'
                  : 'text-gray-600 dark:text-gray-400'
              }`}
              onClick={() => setTransactionType('expense')}
            >
              Expense
            </button>
            <button
              className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
                transactionType === 'income'
                  ? 'bg-white dark:bg-gray-700 shadow-sm text-green-600'
                  : 'text-gray-600 dark:text-gray-400'
              }`}
              onClick={() => setTransactionType('income')}
            >
              Income
            </button>
          </div>

          {/* Amount */}
          <Input
            label="Amount"
            type="number"
            placeholder="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            leftIcon={<span className="text-lg">₹</span>}
          />

          {/* Category */}
          <Select
            label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            options={[
              { value: '', label: 'Select category' },
              ...(transactionType === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES).map(
                (c) => ({
                  value: c.id,
                  label: `${c.icon} ${c.name}`,
                })
              ),
            ]}
          />

          {/* Description */}
          <Input
            label="Description (optional)"
            placeholder="What was this for?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          {/* Payment Method */}
          {transactionType === 'expense' && (
            <Select
              label="Payment Method"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              options={[
                { value: 'upi', label: 'UPI' },
                { value: 'card', label: 'Card' },
                { value: 'cash', label: 'Cash' },
                { value: 'netbanking', label: 'Net Banking' },
                { value: 'wallet', label: 'Wallet' },
              ]}
            />
          )}

          {/* Submit */}
          <div className="flex gap-3 pt-4">
            <Button variant="outline" className="flex-1" onClick={() => setShowAddModal(false)}>
              Cancel
            </Button>
            <Button
              className="flex-1"
              onClick={handleAddTransaction}
              disabled={!amount || !category}
            >
              {transactionType === 'income' ? 'Add Income' : 'Add Expense'}
            </Button>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  );
}
