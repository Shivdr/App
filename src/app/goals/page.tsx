'use client';

import { useState } from 'react';
import { Plus, Target, TrendingUp, Calendar, Sparkles } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { useStore } from '@/store/useStore';
import { formatCurrency, formatDate, calculatePercentage, getDaysUntil } from '@/lib/utils';
import { Goal } from '@/types';

const GOAL_CATEGORIES = [
  { id: 'emergency', name: 'Emergency Fund', icon: '🏥', color: '#ef4444' },
  { id: 'vacation', name: 'Vacation', icon: '✈️', color: '#3b82f6' },
  { id: 'wedding', name: 'Wedding', icon: '💒', color: '#ec4899' },
  { id: 'home', name: 'Home', icon: '🏠', color: '#8b5cf6' },
  { id: 'car', name: 'Car', icon: '🚗', color: '#f59e0b' },
  { id: 'education', name: 'Education', icon: '🎓', color: '#06b6d4' },
  { id: 'retirement', name: 'Retirement', icon: '👴', color: '#10b981' },
  { id: 'other', name: 'Other', icon: '🎯', color: '#64748b' },
] as const;

const PRIORITY_COLORS = {
  low: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
  medium: 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300',
  high: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
};

export default function GoalsPage() {
  const { goals, addGoal, updateGoal, deleteGoal, addToGoal } = useStore();
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAddAmountModal, setShowAddAmountModal] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);
  const [addAmount, setAddAmount] = useState('');

  // Form state
  const [name, setName] = useState('');
  const [category, setCategory] = useState<Goal['category']>('other');
  const [targetAmount, setTargetAmount] = useState('');
  const [deadline, setDeadline] = useState('');
  const [priority, setPriority] = useState<Goal['priority']>('medium');

  // Calculate totals
  const totalTargetAmount = goals.reduce((sum, g) => sum + g.targetAmount, 0);
  const totalSavedAmount = goals.reduce((sum, g) => sum + g.savedAmount, 0);
  const overallProgress = calculatePercentage(totalSavedAmount, totalTargetAmount);
  const completedGoals = goals.filter((g) => g.savedAmount >= g.targetAmount).length;

  const handleAddGoal = () => {
    if (!name || !targetAmount || !deadline) return;

    addGoal({
      userId: '',
      name,
      category,
      targetAmount: parseFloat(targetAmount),
      savedAmount: 0,
      deadline: new Date(deadline),
      priority,
    });

    setName('');
    setTargetAmount('');
    setDeadline('');
    setShowAddModal(false);
  };

  const handleAddAmount = () => {
    if (!selectedGoal || !addAmount) return;
    addToGoal(selectedGoal.id, parseFloat(addAmount));
    setAddAmount('');
    setSelectedGoal(null);
    setShowAddAmountModal(false);
  };

  const openAddAmount = (goal: Goal) => {
    setSelectedGoal(goal);
    setShowAddAmountModal(true);
  };

  return (
    <DashboardLayout>
      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-0">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-indigo-100 text-sm">Total Goals</p>
              <p className="text-2xl font-bold mt-1">{goals.length}</p>
            </div>
            <Target className="w-8 h-8 text-indigo-200" />
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-emerald-500 to-green-600 text-white border-0">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-emerald-100 text-sm">Total Saved</p>
              <p className="text-2xl font-bold mt-1">{formatCurrency(totalSavedAmount)}</p>
            </div>
            <TrendingUp className="w-8 h-8 text-emerald-200" />
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-amber-500 to-orange-600 text-white border-0">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-amber-100 text-sm">Overall Progress</p>
              <p className="text-2xl font-bold mt-1">{overallProgress}%</p>
            </div>
            <Sparkles className="w-8 h-8 text-amber-200" />
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-cyan-500 to-blue-600 text-white border-0">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-cyan-100 text-sm">Completed</p>
              <p className="text-2xl font-bold mt-1">{completedGoals} goals</p>
            </div>
            <Calendar className="w-8 h-8 text-cyan-200" />
          </div>
        </Card>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Your Financial Goals</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Track progress towards your dreams</p>
        </div>
        <Button onClick={() => setShowAddModal(true)}>
          <Plus className="w-4 h-4" />
          Add Goal
        </Button>
      </div>

      {/* Goals Grid */}
      {goals.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {goals.map((goal) => {
            const categoryInfo = GOAL_CATEGORIES.find((c) => c.id === goal.category);
            const progress = calculatePercentage(goal.savedAmount, goal.targetAmount);
            const daysLeft = getDaysUntil(goal.deadline);
            const isCompleted = goal.savedAmount >= goal.targetAmount;
            const remaining = goal.targetAmount - goal.savedAmount;
            const monthsLeft = Math.max(1, Math.ceil(daysLeft / 30));
            const monthlyRequired = remaining / monthsLeft;

            return (
              <Card key={goal.id} className="relative overflow-hidden">
                {isCompleted && (
                  <div className="absolute top-0 right-0 bg-green-500 text-white text-xs px-3 py-1 rounded-bl-lg font-medium">
                    Completed! 🎉
                  </div>
                )}
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl"
                        style={{ backgroundColor: `${categoryInfo?.color}20` }}
                      >
                        {categoryInfo?.icon}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white">{goal.name}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs font-medium ${PRIORITY_COLORS[goal.priority]}`}
                          >
                            {goal.priority}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Progress */}
                  <div className="space-y-3 mb-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500 dark:text-gray-400">Progress</span>
                      <span className="font-medium">{progress}%</span>
                    </div>
                    <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${Math.min(progress, 100)}%`,
                          backgroundColor: isCompleted ? '#10b981' : categoryInfo?.color,
                        }}
                      />
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="font-medium text-gray-900 dark:text-white">
                        {formatCurrency(goal.savedAmount)}
                      </span>
                      <span className="text-gray-500 dark:text-gray-400">
                        of {formatCurrency(goal.targetAmount)}
                      </span>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500 dark:text-gray-400">Deadline</span>
                      <span className="font-medium">{formatDate(goal.deadline)}</span>
                    </div>
                    {!isCompleted && (
                      <>
                        <div className="flex justify-between">
                          <span className="text-gray-500 dark:text-gray-400">Days Left</span>
                          <span className={`font-medium ${daysLeft < 30 ? 'text-red-500' : ''}`}>
                            {daysLeft > 0 ? `${daysLeft} days` : 'Overdue'}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500 dark:text-gray-400">Monthly Target</span>
                          <span className="font-medium text-indigo-600">
                            {formatCurrency(Math.max(0, monthlyRequired))}
                          </span>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 flex gap-2">
                    {!isCompleted && (
                      <Button
                        variant="primary"
                        size="sm"
                        className="flex-1"
                        onClick={() => openAddAmount(goal)}
                      >
                        Add Money
                      </Button>
                    )}
                    <Button variant="ghost" size="sm" className={isCompleted ? 'flex-1' : ''}>
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-500"
                      onClick={() => deleteGoal(goal.id)}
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
            <Target className="w-16 h-16 mx-auto mb-4 text-gray-300 dark:text-gray-700" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No goals yet
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              Set your first financial goal and start working towards it
            </p>
            <Button onClick={() => setShowAddModal(true)}>
              <Plus className="w-4 h-4" />
              Create Your First Goal
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Goal Suggestions */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Suggested Goals for You</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-4 gap-3">
            {GOAL_CATEGORIES.slice(0, 4).map((cat) => (
              <button
                key={cat.id}
                onClick={() => {
                  setCategory(cat.id);
                  setName(`My ${cat.name}`);
                  setShowAddModal(true);
                }}
                className="p-4 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-950 transition-all text-left"
              >
                <span className="text-3xl">{cat.icon}</span>
                <p className="font-medium text-gray-900 dark:text-white mt-2">{cat.name}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Click to create</p>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Add Goal Modal */}
      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Create New Goal" size="md">
        <div className="space-y-4">
          <Input
            label="Goal Name"
            placeholder="e.g., Dream Vacation to Maldives"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <Select
            label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value as Goal['category'])}
            options={GOAL_CATEGORIES.map((c) => ({ value: c.id, label: `${c.icon} ${c.name}` }))}
          />

          <Input
            label="Target Amount"
            type="number"
            placeholder="500000"
            value={targetAmount}
            onChange={(e) => setTargetAmount(e.target.value)}
            leftIcon={<span>₹</span>}
          />

          <Input
            label="Target Date"
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
          />

          <Select
            label="Priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value as Goal['priority'])}
            options={[
              { value: 'low', label: 'Low' },
              { value: 'medium', label: 'Medium' },
              { value: 'high', label: 'High' },
            ]}
          />

          <div className="flex gap-3 pt-4">
            <Button variant="outline" className="flex-1" onClick={() => setShowAddModal(false)}>
              Cancel
            </Button>
            <Button className="flex-1" onClick={handleAddGoal} disabled={!name || !targetAmount || !deadline}>
              Create Goal
            </Button>
          </div>
        </div>
      </Modal>

      {/* Add Amount Modal */}
      <Modal
        isOpen={showAddAmountModal}
        onClose={() => setShowAddAmountModal(false)}
        title={`Add to "${selectedGoal?.name}"`}
        size="sm"
      >
        <div className="space-y-4">
          <Input
            label="Amount to Add"
            type="number"
            placeholder="5000"
            value={addAmount}
            onChange={(e) => setAddAmount(e.target.value)}
            leftIcon={<span>₹</span>}
          />

          {selectedGoal && (
            <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800 text-sm">
              <div className="flex justify-between mb-1">
                <span className="text-gray-500">Current</span>
                <span className="font-medium">{formatCurrency(selectedGoal.savedAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">After Adding</span>
                <span className="font-medium text-green-600">
                  {formatCurrency(selectedGoal.savedAmount + (parseFloat(addAmount) || 0))}
                </span>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Button variant="outline" className="flex-1" onClick={() => setShowAddAmountModal(false)}>
              Cancel
            </Button>
            <Button className="flex-1" onClick={handleAddAmount} disabled={!addAmount}>
              Add Money
            </Button>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  );
}
