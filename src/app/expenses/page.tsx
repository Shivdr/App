'use client';

import { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  Filter,
  Download,
  Trash2,
  Edit,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { useStore } from '@/store/useStore';
import { formatCurrency, formatDate, groupByDate } from '@/lib/utils';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, Transaction } from '@/types';

export default function ExpensesPage() {
  const { transactions, addTransaction, deleteTransaction } = useStore();
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [filterCategory, setFilterCategory] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'amount'>('date');

  // Form state
  const [transactionType, setTransactionType] = useState<'income' | 'expense'>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  // Filter and sort transactions
  const filteredTransactions = useMemo(() => {
    let result = [...transactions];

    // Filter by type
    if (filterType !== 'all') {
      result = result.filter((t) => t.type === filterType);
    }

    // Filter by category
    if (filterCategory) {
      result = result.filter((t) => t.category === filterCategory);
    }

    // Search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (t) =>
          t.description?.toLowerCase().includes(query) ||
          t.category.toLowerCase().includes(query)
      );
    }

    // Sort
    result.sort((a, b) => {
      if (sortBy === 'date') {
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      }
      return b.amount - a.amount;
    });

    return result;
  }, [transactions, filterType, filterCategory, searchQuery, sortBy]);

  // Group by date
  const groupedTransactions = useMemo(() => {
    return groupByDate(filteredTransactions);
  }, [filteredTransactions]);

  // Stats
  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const handleAddTransaction = () => {
    if (!amount || !category) return;

    addTransaction({
      userId: '',
      type: transactionType,
      amount: parseFloat(amount),
      category,
      description,
      date: new Date(date),
      paymentMethod: paymentMethod as Transaction['paymentMethod'],
    });

    // Reset form
    setAmount('');
    setCategory('');
    setDescription('');
    setDate(new Date().toISOString().split('T')[0]);
    setShowAddModal(false);
  };

  const allCategories = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

  return (
    <DashboardLayout onAddTransaction={() => setShowAddModal(true)}>
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white border-0">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm">Total Income</p>
              <p className="text-2xl font-bold mt-1">{formatCurrency(totalIncome)}</p>
            </div>
            <ArrowUpRight className="w-8 h-8 text-green-200" />
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-red-500 to-rose-600 text-white border-0">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-red-100 text-sm">Total Expenses</p>
              <p className="text-2xl font-bold mt-1">{formatCurrency(totalExpenses)}</p>
            </div>
            <ArrowDownRight className="w-8 h-8 text-red-200" />
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-0">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-indigo-100 text-sm">Net Balance</p>
              <p className="text-2xl font-bold mt-1">{formatCurrency(totalIncome - totalExpenses)}</p>
            </div>
            <Calendar className="w-8 h-8 text-indigo-200" />
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="py-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search transactions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                leftIcon={<Search className="w-4 h-4" />}
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              <Select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as 'all' | 'income' | 'expense')}
                options={[
                  { value: 'all', label: 'All Types' },
                  { value: 'income', label: 'Income' },
                  { value: 'expense', label: 'Expense' },
                ]}
              />
              <Select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                options={[
                  { value: '', label: 'All Categories' },
                  ...allCategories.map((c) => ({ value: c.id, label: c.name })),
                ]}
              />
              <Select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'date' | 'amount')}
                options={[
                  { value: 'date', label: 'Sort by Date' },
                  { value: 'amount', label: 'Sort by Amount' },
                ]}
              />
              <Button variant="outline" size="md">
                <Download className="w-4 h-4" />
                Export
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Transactions List */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>All Transactions ({filteredTransactions.length})</CardTitle>
          <Button onClick={() => setShowAddModal(true)}>
            <Plus className="w-4 h-4" />
            Add New
          </Button>
        </CardHeader>
        <CardContent>
          {Object.keys(groupedTransactions).length > 0 ? (
            <div className="space-y-6">
              {Object.entries(groupedTransactions).map(([date, items]) => (
                <div key={date}>
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3">
                    {date}
                  </h3>
                  <div className="space-y-2">
                    {items.map((transaction) => {
                      const category =
                        transaction.type === 'expense'
                          ? EXPENSE_CATEGORIES.find((c) => c.id === transaction.category)
                          : INCOME_CATEGORIES.find((c) => c.id === transaction.category);

                      return (
                        <div
                          key={transaction.id}
                          className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors group"
                        >
                          <div className="flex items-center gap-4">
                            <div
                              className="w-12 h-12 rounded-xl flex items-center justify-center text-xl"
                              style={{ backgroundColor: `${category?.color}20` }}
                            >
                              {category?.icon || '💰'}
                            </div>
                            <div>
                              <p className="font-medium text-gray-900 dark:text-white">
                                {transaction.description || category?.name}
                              </p>
                              <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                                <span>{category?.name}</span>
                                <span>•</span>
                                <span className="capitalize">{transaction.paymentMethod}</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <p
                              className={`text-lg font-semibold ${
                                transaction.type === 'income'
                                  ? 'text-green-600 dark:text-green-400'
                                  : 'text-red-600 dark:text-red-400'
                              }`}
                            >
                              {transaction.type === 'income' ? '+' : '-'}
                              {formatCurrency(transaction.amount)}
                            </p>
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg">
                                <Edit className="w-4 h-4 text-gray-500" />
                              </button>
                              <button
                                className="p-2 hover:bg-red-100 dark:hover:bg-red-900 rounded-lg"
                                onClick={() => deleteTransaction(transaction.id)}
                              >
                                <Trash2 className="w-4 h-4 text-red-500" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400">
              <Filter className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium">No transactions found</p>
              <p className="text-sm mt-1">Try adjusting your filters or add a new transaction</p>
              <Button className="mt-4" onClick={() => setShowAddModal(true)}>
                <Plus className="w-4 h-4" />
                Add Transaction
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add Transaction Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add Transaction"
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

          <Input
            label="Amount"
            type="number"
            placeholder="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            leftIcon={<span className="text-lg">₹</span>}
          />

          <Select
            label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            options={[
              { value: '', label: 'Select category' },
              ...(transactionType === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES).map(
                (c) => ({ value: c.id, label: `${c.icon} ${c.name}` })
              ),
            ]}
          />

          <Input
            label="Description"
            placeholder="What was this for?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <Input
            label="Date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />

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

          <div className="flex gap-3 pt-4">
            <Button variant="outline" className="flex-1" onClick={() => setShowAddModal(false)}>
              Cancel
            </Button>
            <Button className="flex-1" onClick={handleAddTransaction} disabled={!amount || !category}>
              Add Transaction
            </Button>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  );
}
