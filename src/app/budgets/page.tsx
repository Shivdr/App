'use client';

import { useState } from 'react';
import { Plus, PiggyBank, TrendingUp, AlertTriangle } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { useStore } from '@/store/useStore';
import { formatCurrency, calculatePercentage } from '@/lib/utils';
import { EXPENSE_CATEGORIES, INDIAN_FESTIVALS } from '@/types';

const BUDGET_TEMPLATES = [
  { name: 'Monthly Essentials', categories: ['food', 'transport', 'bills', 'groceries'], multiplier: 1 },
  { name: 'Diwali Budget', categories: ['shopping', 'gifts', 'festival'], multiplier: 2.5 },
  { name: 'Wedding Budget', categories: ['shopping', 'gifts', 'travel', 'personal'], multiplier: 5 },
  { name: 'Vacation Budget', categories: ['travel', 'food', 'entertainment'], multiplier: 2 },
  { name: 'Student Budget', categories: ['education', 'food', 'transport', 'entertainment'], multiplier: 0.7 },
];

export default function BudgetsPage() {
  const { budgets, addBudget, deleteBudget, transactions } = useStore();
  const [showAddModal, setShowAddModal] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState('');
  const [period, setPeriod] = useState<'monthly' | 'weekly' | 'yearly'>('monthly');

  // Calculate spent amounts for each budget
  const getBudgetSpent = (categoryId: string) => {
    return transactions
      .filter((t) => t.type === 'expense' && t.category === categoryId)
      .reduce((sum, t) => sum + t.amount, 0);
  };

  // Overall budget stats
  const totalBudget = budgets.reduce((sum, b) => sum + b.amount, 0);
  const totalSpent = budgets.reduce((sum, b) => sum + getBudgetSpent(b.category), 0);
  const overBudgetCount = budgets.filter((b) => getBudgetSpent(b.category) > b.amount).length;

  const handleAddBudget = () => {
    if (!name || !category || !amount) return;

    addBudget({
      userId: '',
      name,
      category,
      amount: parseFloat(amount),
      period,
      startDate: new Date(),
      alerts: true,
      alertThreshold: 80,
      color: EXPENSE_CATEGORIES.find((c) => c.id === category)?.color || '#6366f1',
    });

    setName('');
    setCategory('');
    setAmount('');
    setShowAddModal(false);
  };

  const applyTemplate = (template: typeof BUDGET_TEMPLATES[0]) => {
    template.categories.forEach((cat) => {
      const categoryInfo = EXPENSE_CATEGORIES.find((c) => c.id === cat);
      if (categoryInfo) {
        addBudget({
          userId: '',
          name: categoryInfo.name,
          category: cat,
          amount: 5000 * template.multiplier,
          period: 'monthly',
          startDate: new Date(),
          alerts: true,
          alertThreshold: 80,
          color: categoryInfo.color,
        });
      }
    });
    setShowTemplateModal(false);
  };

  return (
    <DashboardLayout>
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-0">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-indigo-100 text-sm">Total Budget</p>
              <p className="text-2xl font-bold mt-1">{formatCurrency(totalBudget)}</p>
            </div>
            <PiggyBank className="w-8 h-8 text-indigo-200" />
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-emerald-500 to-green-600 text-white border-0">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-emerald-100 text-sm">Total Spent</p>
              <p className="text-2xl font-bold mt-1">{formatCurrency(totalSpent)}</p>
            </div>
            <TrendingUp className="w-8 h-8 text-emerald-200" />
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-amber-500 to-orange-600 text-white border-0">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-amber-100 text-sm">Over Budget</p>
              <p className="text-2xl font-bold mt-1">{overBudgetCount} categories</p>
            </div>
            <AlertTriangle className="w-8 h-8 text-amber-200" />
          </div>
        </Card>
      </div>

      {/* Quick Templates */}
      <Card className="mb-6">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Quick Budget Templates</CardTitle>
          <Button variant="outline" size="sm" onClick={() => setShowTemplateModal(true)}>
            View All Templates
          </Button>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {BUDGET_TEMPLATES.slice(0, 5).map((template) => (
              <button
                key={template.name}
                onClick={() => applyTemplate(template)}
                className="p-4 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-950 transition-all text-left"
              >
                <p className="font-medium text-gray-900 dark:text-white text-sm">{template.name}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {template.categories.length} categories
                </p>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Budgets Grid */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Your Budgets</h2>
        <Button onClick={() => setShowAddModal(true)}>
          <Plus className="w-4 h-4" />
          Add Budget
        </Button>
      </div>

      {budgets.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {budgets.map((budget) => {
            const spent = getBudgetSpent(budget.category);
            const progress = calculatePercentage(spent, budget.amount);
            const isOverBudget = spent > budget.amount;
            const remaining = budget.amount - spent;
            const category = EXPENSE_CATEGORIES.find((c) => c.id === budget.category);

            return (
              <Card key={budget.id} className="relative overflow-hidden">
                {isOverBudget && (
                  <div className="absolute top-0 right-0 bg-red-500 text-white text-xs px-2 py-1 rounded-bl-lg">
                    Over Budget!
                  </div>
                )}
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center text-xl"
                        style={{ backgroundColor: `${category?.color}20` }}
                      >
                        {category?.icon || '💰'}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white">{budget.name}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400 capitalize">
                          {budget.period}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500 dark:text-gray-400">Spent</span>
                      <span className={`font-medium ${isOverBudget ? 'text-red-500' : ''}`}>
                        {formatCurrency(spent)} / {formatCurrency(budget.amount)}
                      </span>
                    </div>

                    <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          isOverBudget
                            ? 'bg-red-500'
                            : progress > 80
                            ? 'bg-amber-500'
                            : 'bg-emerald-500'
                        }`}
                        style={{ width: `${Math.min(progress, 100)}%` }}
                      />
                    </div>

                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500 dark:text-gray-400">
                        {isOverBudget ? 'Overspent' : 'Remaining'}
                      </span>
                      <span
                        className={`font-medium ${
                          isOverBudget ? 'text-red-500' : 'text-emerald-500'
                        }`}
                      >
                        {isOverBudget ? '-' : ''}
                        {formatCurrency(Math.abs(remaining))}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 flex gap-2">
                    <Button variant="ghost" size="sm" className="flex-1">
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="flex-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-950"
                      onClick={() => deleteBudget(budget.id)}
                    >
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <PiggyBank className="w-16 h-16 mx-auto mb-4 text-gray-300 dark:text-gray-700" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No budgets yet
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              Create your first budget to start tracking your spending
            </p>
            <div className="flex gap-3 justify-center">
              <Button onClick={() => setShowAddModal(true)}>
                <Plus className="w-4 h-4" />
                Create Budget
              </Button>
              <Button variant="outline" onClick={() => setShowTemplateModal(true)}>
                Use Template
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Upcoming Festivals Alert */}
      <Card className="mt-6 bg-gradient-to-r from-orange-50 to-amber-50 dark:from-orange-950 dark:to-amber-950 border-orange-200 dark:border-orange-800">
        <CardContent className="py-4">
          <div className="flex items-center gap-4">
            <div className="text-4xl">🪔</div>
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900 dark:text-white">Festival Season Coming!</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Plan ahead for Diwali, Dussehra and other festivals. Create special budgets now!
              </p>
            </div>
            <Button
              size="sm"
              className="bg-orange-500 hover:bg-orange-600"
              onClick={() => applyTemplate(BUDGET_TEMPLATES[1])}
            >
              Create Festival Budget
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Add Budget Modal */}
      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Create Budget" size="md">
        <div className="space-y-4">
          <Input
            label="Budget Name"
            placeholder="e.g., Monthly Food Budget"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <Select
            label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            options={[
              { value: '', label: 'Select category' },
              ...EXPENSE_CATEGORIES.map((c) => ({ value: c.id, label: `${c.icon} ${c.name}` })),
            ]}
          />

          <Input
            label="Budget Amount"
            type="number"
            placeholder="10000"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            leftIcon={<span>₹</span>}
          />

          <Select
            label="Period"
            value={period}
            onChange={(e) => setPeriod(e.target.value as 'monthly' | 'weekly' | 'yearly')}
            options={[
              { value: 'weekly', label: 'Weekly' },
              { value: 'monthly', label: 'Monthly' },
              { value: 'yearly', label: 'Yearly' },
            ]}
          />

          <div className="flex gap-3 pt-4">
            <Button variant="outline" className="flex-1" onClick={() => setShowAddModal(false)}>
              Cancel
            </Button>
            <Button className="flex-1" onClick={handleAddBudget} disabled={!name || !category || !amount}>
              Create Budget
            </Button>
          </div>
        </div>
      </Modal>

      {/* Templates Modal */}
      <Modal
        isOpen={showTemplateModal}
        onClose={() => setShowTemplateModal(false)}
        title="Budget Templates"
        size="lg"
      >
        <div className="space-y-4">
          <p className="text-gray-500 dark:text-gray-400">
            Choose a template to quickly set up budgets for common scenarios
          </p>
          <div className="grid gap-3">
            {BUDGET_TEMPLATES.map((template) => (
              <button
                key={template.name}
                onClick={() => applyTemplate(template)}
                className="p-4 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-950 transition-all text-left"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">{template.name}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      Categories: {template.categories.map((c) =>
                        EXPENSE_CATEGORIES.find((cat) => cat.id === c)?.name
                      ).join(', ')}
                    </p>
                  </div>
                  <Button size="sm">Apply</Button>
                </div>
              </button>
            ))}
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  );
}
