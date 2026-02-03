'use client';

import { useState } from 'react';
import { Plus, Bell, CheckCircle, Clock, AlertTriangle, Calendar } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { useStore } from '@/store/useStore';
import { formatCurrency, formatDate, getDaysUntil } from '@/lib/utils';
import { Bill } from '@/types';

const BILL_CATEGORIES = [
  { id: 'electricity', name: 'Electricity', icon: '⚡', color: '#f59e0b' },
  { id: 'water', name: 'Water', icon: '💧', color: '#3b82f6' },
  { id: 'gas', name: 'Gas', icon: '🔥', color: '#ef4444' },
  { id: 'internet', name: 'Internet', icon: '📶', color: '#8b5cf6' },
  { id: 'mobile', name: 'Mobile', icon: '📱', color: '#10b981' },
  { id: 'rent', name: 'Rent', icon: '🏠', color: '#ec4899' },
  { id: 'emi', name: 'EMI', icon: '🏦', color: '#6366f1' },
  { id: 'insurance', name: 'Insurance', icon: '🛡️', color: '#06b6d4' },
  { id: 'subscription', name: 'Subscription', icon: '📺', color: '#f97316' },
  { id: 'other', name: 'Other', icon: '📄', color: '#64748b' },
] as const;

export default function BillsPage() {
  const { bills, addBill, deleteBill, markBillPaid } = useStore();
  const [showAddModal, setShowAddModal] = useState(false);
  const [filter, setFilter] = useState<'all' | 'pending' | 'paid'>('all');

  // Form state
  const [name, setName] = useState('');
  const [category, setCategory] = useState<Bill['category']>('other');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [frequency, setFrequency] = useState<Bill['frequency']>('monthly');
  const [reminder, setReminder] = useState(true);

  // Filter bills
  const filteredBills = bills.filter((bill) => {
    if (filter === 'pending') return !bill.isPaid;
    if (filter === 'paid') return bill.isPaid;
    return true;
  });

  // Sort by due date
  const sortedBills = [...filteredBills].sort((a, b) => {
    if (a.isPaid !== b.isPaid) return a.isPaid ? 1 : -1;
    return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
  });

  // Stats
  const pendingBills = bills.filter((b) => !b.isPaid);
  const totalPending = pendingBills.reduce((sum, b) => sum + b.amount, 0);
  const overdueBills = pendingBills.filter((b) => getDaysUntil(b.dueDate) < 0);
  const dueSoonBills = pendingBills.filter((b) => {
    const days = getDaysUntil(b.dueDate);
    return days >= 0 && days <= 7;
  });

  const handleAddBill = () => {
    if (!name || !amount || !dueDate) return;

    addBill({
      userId: '',
      name,
      category,
      amount: parseFloat(amount),
      dueDate: new Date(dueDate),
      frequency,
      autopay: false,
      reminder,
      reminderDays: 3,
      isPaid: false,
    });

    setName('');
    setAmount('');
    setDueDate('');
    setShowAddModal(false);
  };

  const getBillStatus = (bill: Bill) => {
    if (bill.isPaid) return { text: 'Paid', color: 'text-green-600 bg-green-100 dark:bg-green-900', icon: CheckCircle };
    const days = getDaysUntil(bill.dueDate);
    if (days < 0) return { text: 'Overdue', color: 'text-red-600 bg-red-100 dark:bg-red-900', icon: AlertTriangle };
    if (days <= 3) return { text: 'Due Soon', color: 'text-amber-600 bg-amber-100 dark:bg-amber-900', icon: Clock };
    return { text: `${days} days`, color: 'text-gray-600 bg-gray-100 dark:bg-gray-800', icon: Calendar };
  };

  return (
    <DashboardLayout>
      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-0">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-indigo-100 text-sm">Total Bills</p>
              <p className="text-2xl font-bold mt-1">{bills.length}</p>
            </div>
            <Bell className="w-8 h-8 text-indigo-200" />
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-amber-500 to-orange-600 text-white border-0">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-amber-100 text-sm">Pending Amount</p>
              <p className="text-2xl font-bold mt-1">{formatCurrency(totalPending)}</p>
            </div>
            <Clock className="w-8 h-8 text-amber-200" />
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-red-500 to-rose-600 text-white border-0">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-red-100 text-sm">Overdue</p>
              <p className="text-2xl font-bold mt-1">{overdueBills.length} bills</p>
            </div>
            <AlertTriangle className="w-8 h-8 text-red-200" />
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-emerald-500 to-green-600 text-white border-0">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-emerald-100 text-sm">Due This Week</p>
              <p className="text-2xl font-bold mt-1">{dueSoonBills.length} bills</p>
            </div>
            <Calendar className="w-8 h-8 text-emerald-200" />
          </div>
        </Card>
      </div>

      {/* Filter and Add */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex gap-2 p-1 bg-gray-100 dark:bg-gray-800 rounded-xl">
          {(['all', 'pending', 'paid'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize ${
                filter === f
                  ? 'bg-white dark:bg-gray-700 shadow-sm text-indigo-600'
                  : 'text-gray-600 dark:text-gray-400'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="flex-1" />
        <Button onClick={() => setShowAddModal(true)}>
          <Plus className="w-4 h-4" />
          Add Bill
        </Button>
      </div>

      {/* Bills List */}
      {sortedBills.length > 0 ? (
        <div className="space-y-4">
          {sortedBills.map((bill) => {
            const categoryInfo = BILL_CATEGORIES.find((c) => c.id === bill.category);
            const status = getBillStatus(bill);
            const StatusIcon = status.icon;

            return (
              <Card key={bill.id} className={bill.isPaid ? 'opacity-60' : ''}>
                <CardContent className="py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div
                        className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl"
                        style={{ backgroundColor: `${categoryInfo?.color}20` }}
                      >
                        {categoryInfo?.icon}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white">{bill.name}</h3>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-sm text-gray-500 dark:text-gray-400">
                            Due {formatDate(bill.dueDate)}
                          </span>
                          <span className="text-sm text-gray-500 dark:text-gray-400 capitalize">
                            • {bill.frequency}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-xl font-bold text-gray-900 dark:text-white">
                          {formatCurrency(bill.amount)}
                        </p>
                        <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${status.color}`}>
                          <StatusIcon className="w-3 h-3" />
                          {status.text}
                        </div>
                      </div>

                      {!bill.isPaid && (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => markBillPaid(bill.id)}
                        >
                          <CheckCircle className="w-4 h-4" />
                          Mark Paid
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-500"
                        onClick={() => deleteBill(bill.id)}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <Bell className="w-16 h-16 mx-auto mb-4 text-gray-300 dark:text-gray-700" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No bills to track
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              Add your recurring bills to never miss a payment
            </p>
            <Button onClick={() => setShowAddModal(true)}>
              <Plus className="w-4 h-4" />
              Add Your First Bill
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Common Bills Quick Add */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Quick Add Common Bills</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {BILL_CATEGORIES.slice(0, 5).map((cat) => (
              <button
                key={cat.id}
                onClick={() => {
                  setCategory(cat.id);
                  setName(cat.name);
                  setShowAddModal(true);
                }}
                className="p-3 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-950 transition-all text-center"
              >
                <span className="text-2xl">{cat.icon}</span>
                <p className="text-sm font-medium text-gray-900 dark:text-white mt-1">{cat.name}</p>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Add Bill Modal */}
      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add New Bill" size="md">
        <div className="space-y-4">
          <Input
            label="Bill Name"
            placeholder="e.g., Electricity Bill"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <Select
            label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value as Bill['category'])}
            options={BILL_CATEGORIES.map((c) => ({ value: c.id, label: `${c.icon} ${c.name}` }))}
          />

          <Input
            label="Amount"
            type="number"
            placeholder="2000"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            leftIcon={<span>₹</span>}
          />

          <Input
            label="Due Date"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />

          <Select
            label="Frequency"
            value={frequency}
            onChange={(e) => setFrequency(e.target.value as Bill['frequency'])}
            options={[
              { value: 'one-time', label: 'One Time' },
              { value: 'monthly', label: 'Monthly' },
              { value: 'quarterly', label: 'Quarterly' },
              { value: 'yearly', label: 'Yearly' },
            ]}
          />

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="reminder"
              checked={reminder}
              onChange={(e) => setReminder(e.target.checked)}
              className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
            />
            <label htmlFor="reminder" className="text-sm text-gray-700 dark:text-gray-300">
              Send reminder before due date
            </label>
          </div>

          <div className="flex gap-3 pt-4">
            <Button variant="outline" className="flex-1" onClick={() => setShowAddModal(false)}>
              Cancel
            </Button>
            <Button className="flex-1" onClick={handleAddBill} disabled={!name || !amount || !dueDate}>
              Add Bill
            </Button>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  );
}
