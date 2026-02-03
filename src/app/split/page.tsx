'use client';

import { useState } from 'react';
import { Plus, Users, Receipt, ArrowRight, Check, UserPlus } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { useStore } from '@/store/useStore';
import { formatCurrency, formatDate, generateId } from '@/lib/utils';
import { SplitGroup, SplitMember, SplitExpense, SplitShare } from '@/types';

export default function SplitPage() {
  const { splitGroups, addSplitGroup, deleteSplitGroup, splitExpenses, addSplitExpense } = useStore();
  const [showAddGroupModal, setShowAddGroupModal] = useState(false);
  const [showAddExpenseModal, setShowAddExpenseModal] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<SplitGroup | null>(null);

  // Group form state
  const [groupName, setGroupName] = useState('');
  const [groupDescription, setGroupDescription] = useState('');
  const [memberName, setMemberName] = useState('');
  const [members, setMembers] = useState<SplitMember[]>([]);

  // Expense form state
  const [expenseDescription, setExpenseDescription] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [paidBy, setPaidBy] = useState('');
  const [splitType, setSplitType] = useState<'equal' | 'exact'>('equal');

  const addMember = () => {
    if (!memberName.trim()) return;
    setMembers([...members, { id: generateId(), name: memberName.trim() }]);
    setMemberName('');
  };

  const removeMember = (id: string) => {
    setMembers(members.filter((m) => m.id !== id));
  };

  const handleCreateGroup = () => {
    if (!groupName || members.length < 2) return;

    // Add yourself to the group
    const allMembers = [{ id: 'me', name: 'You' }, ...members];

    addSplitGroup({
      name: groupName,
      description: groupDescription,
      members: allMembers,
      createdBy: 'me',
    });

    setGroupName('');
    setGroupDescription('');
    setMembers([]);
    setShowAddGroupModal(false);
  };

  const handleAddExpense = () => {
    if (!selectedGroup || !expenseDescription || !expenseAmount || !paidBy) return;

    const amount = parseFloat(expenseAmount);
    const splitAmount = amount / selectedGroup.members.length;

    const splits: SplitShare[] = selectedGroup.members.map((member) => ({
      memberId: member.id,
      amount: splitAmount,
      isPaid: member.id === paidBy,
    }));

    addSplitExpense({
      groupId: selectedGroup.id,
      description: expenseDescription,
      amount,
      paidBy,
      splitType,
      splits,
      date: new Date(),
    });

    setExpenseDescription('');
    setExpenseAmount('');
    setPaidBy('');
    setShowAddExpenseModal(false);
  };

  const getGroupExpenses = (groupId: string) => {
    return splitExpenses.filter((e) => e.groupId === groupId);
  };

  const calculateBalances = (group: SplitGroup) => {
    const expenses = getGroupExpenses(group.id);
    const balances: Record<string, number> = {};

    // Initialize balances
    group.members.forEach((m) => {
      balances[m.id] = 0;
    });

    // Calculate who owes what
    expenses.forEach((expense) => {
      const payer = expense.paidBy;
      const splitAmount = expense.amount / group.members.length;

      // Payer gets credit
      balances[payer] += expense.amount;

      // Everyone owes their share
      group.members.forEach((m) => {
        balances[m.id] -= splitAmount;
      });
    });

    return balances;
  };

  const openAddExpense = (group: SplitGroup) => {
    setSelectedGroup(group);
    setShowAddExpenseModal(true);
  };

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Split Expenses</h1>
          <p className="text-gray-500 dark:text-gray-400">Manage shared expenses with friends and family</p>
        </div>
        <Button onClick={() => setShowAddGroupModal(true)}>
          <Plus className="w-4 h-4" />
          Create Group
        </Button>
      </div>

      {/* Groups */}
      {splitGroups.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {splitGroups.map((group) => {
            const expenses = getGroupExpenses(group.id);
            const balances = calculateBalances(group);
            const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
            const myBalance = balances['me'] || 0;

            return (
              <Card key={group.id} className="overflow-hidden">
                <div className="h-2 bg-gradient-to-r from-indigo-500 to-purple-600" />
                <CardContent className="pt-4">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{group.name}</h3>
                      {group.description && (
                        <p className="text-sm text-gray-500 dark:text-gray-400">{group.description}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-1 px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded-lg">
                      <Users className="w-4 h-4 text-gray-500" />
                      <span className="text-sm font-medium">{group.members.length}</span>
                    </div>
                  </div>

                  {/* Members */}
                  <div className="flex flex-wrap gap-2 mb-4">
                    {group.members.map((member) => (
                      <div
                        key={member.id}
                        className="flex items-center gap-1 px-2 py-1 bg-indigo-50 dark:bg-indigo-950 rounded-full"
                      >
                        <div className="w-5 h-5 rounded-full bg-indigo-200 dark:bg-indigo-800 flex items-center justify-center text-xs font-medium text-indigo-700 dark:text-indigo-300">
                          {member.name[0]}
                        </div>
                        <span className="text-xs font-medium text-indigo-700 dark:text-indigo-300">
                          {member.name}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800">
                      <p className="text-xs text-gray-500 dark:text-gray-400">Total Expenses</p>
                      <p className="text-lg font-bold text-gray-900 dark:text-white">
                        {formatCurrency(totalExpenses)}
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800">
                      <p className="text-xs text-gray-500 dark:text-gray-400">Your Balance</p>
                      <p className={`text-lg font-bold ${myBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {myBalance >= 0 ? '+' : ''}{formatCurrency(myBalance)}
                      </p>
                    </div>
                  </div>

                  {/* Recent Expenses */}
                  {expenses.length > 0 && (
                    <div className="mb-4">
                      <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">Recent</p>
                      <div className="space-y-2">
                        {expenses.slice(0, 2).map((expense) => {
                          const payer = group.members.find((m) => m.id === expense.paidBy);
                          return (
                            <div key={expense.id} className="flex items-center justify-between text-sm">
                              <div className="flex items-center gap-2">
                                <Receipt className="w-4 h-4 text-gray-400" />
                                <span className="text-gray-700 dark:text-gray-300">{expense.description}</span>
                              </div>
                              <div className="text-right">
                                <p className="font-medium">{formatCurrency(expense.amount)}</p>
                                <p className="text-xs text-gray-500">by {payer?.name}</p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Balances */}
                  <div className="mb-4">
                    <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">Balances</p>
                    <div className="space-y-1">
                      {group.members.map((member) => {
                        const balance = balances[member.id] || 0;
                        return (
                          <div key={member.id} className="flex items-center justify-between text-sm">
                            <span className="text-gray-700 dark:text-gray-300">{member.name}</span>
                            <span className={balance >= 0 ? 'text-green-600' : 'text-red-600'}>
                              {balance >= 0 ? 'gets back' : 'owes'} {formatCurrency(Math.abs(balance))}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Button
                      variant="primary"
                      size="sm"
                      className="flex-1"
                      onClick={() => openAddExpense(group)}
                    >
                      <Plus className="w-4 h-4" />
                      Add Expense
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-500"
                      onClick={() => deleteSplitGroup(group.id)}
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
            <Users className="w-16 h-16 mx-auto mb-4 text-gray-300 dark:text-gray-700" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No groups yet
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              Create a group to start splitting expenses with friends
            </p>
            <Button onClick={() => setShowAddGroupModal(true)}>
              <Plus className="w-4 h-4" />
              Create Your First Group
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Suggested Groups */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Quick Start Templates</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-4 gap-3">
            {[
              { name: 'Roommates', icon: '🏠', desc: 'Share rent & utilities' },
              { name: 'Trip', icon: '✈️', desc: 'Vacation expenses' },
              { name: 'Dinner', icon: '🍽️', desc: 'Restaurant bills' },
              { name: 'Movie Night', icon: '🎬', desc: 'Entertainment costs' },
            ].map((template) => (
              <button
                key={template.name}
                onClick={() => {
                  setGroupName(template.name);
                  setGroupDescription(template.desc);
                  setShowAddGroupModal(true);
                }}
                className="p-4 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-950 transition-all text-left"
              >
                <span className="text-3xl">{template.icon}</span>
                <p className="font-medium text-gray-900 dark:text-white mt-2">{template.name}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{template.desc}</p>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Create Group Modal */}
      <Modal isOpen={showAddGroupModal} onClose={() => setShowAddGroupModal(false)} title="Create Split Group" size="md">
        <div className="space-y-4">
          <Input
            label="Group Name"
            placeholder="e.g., Goa Trip 2024"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
          />

          <Input
            label="Description (optional)"
            placeholder="What's this group for?"
            value={groupDescription}
            onChange={(e) => setGroupDescription(e.target.value)}
          />

          {/* Add Members */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Add Members
            </label>
            <div className="flex gap-2">
              <Input
                placeholder="Friend's name"
                value={memberName}
                onChange={(e) => setMemberName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addMember()}
              />
              <Button onClick={addMember}>
                <UserPlus className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Members List */}
          <div>
            <div className="flex items-center gap-2 p-2 bg-indigo-50 dark:bg-indigo-950 rounded-lg mb-2">
              <div className="w-8 h-8 rounded-full bg-indigo-200 dark:bg-indigo-800 flex items-center justify-center font-medium text-indigo-700 dark:text-indigo-300">
                Y
              </div>
              <span className="font-medium text-indigo-700 dark:text-indigo-300">You</span>
              <span className="text-xs text-indigo-500">(always included)</span>
            </div>

            {members.map((member) => (
              <div key={member.id} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-800 rounded-lg mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center font-medium">
                    {member.name[0]}
                  </div>
                  <span>{member.name}</span>
                </div>
                <button
                  onClick={() => removeMember(member.id)}
                  className="text-red-500 text-sm hover:underline"
                >
                  Remove
                </button>
              </div>
            ))}

            {members.length === 0 && (
              <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
                Add at least one friend to create a group
              </p>
            )}
          </div>

          <div className="flex gap-3 pt-4">
            <Button variant="outline" className="flex-1" onClick={() => setShowAddGroupModal(false)}>
              Cancel
            </Button>
            <Button className="flex-1" onClick={handleCreateGroup} disabled={!groupName || members.length < 1}>
              Create Group
            </Button>
          </div>
        </div>
      </Modal>

      {/* Add Expense Modal */}
      <Modal
        isOpen={showAddExpenseModal}
        onClose={() => setShowAddExpenseModal(false)}
        title={`Add Expense to "${selectedGroup?.name}"`}
        size="md"
      >
        <div className="space-y-4">
          <Input
            label="Description"
            placeholder="e.g., Dinner at restaurant"
            value={expenseDescription}
            onChange={(e) => setExpenseDescription(e.target.value)}
          />

          <Input
            label="Amount"
            type="number"
            placeholder="1500"
            value={expenseAmount}
            onChange={(e) => setExpenseAmount(e.target.value)}
            leftIcon={<span>₹</span>}
          />

          <Select
            label="Paid By"
            value={paidBy}
            onChange={(e) => setPaidBy(e.target.value)}
            options={[
              { value: '', label: 'Select who paid' },
              ...(selectedGroup?.members.map((m) => ({ value: m.id, label: m.name })) || []),
            ]}
          />

          <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Split equally among:</p>
            <div className="flex flex-wrap gap-2">
              {selectedGroup?.members.map((member) => (
                <div key={member.id} className="flex items-center gap-1 px-2 py-1 bg-white dark:bg-gray-700 rounded-lg">
                  <Check className="w-3 h-3 text-green-500" />
                  <span className="text-sm">{member.name}</span>
                </div>
              ))}
            </div>
            {expenseAmount && selectedGroup && (
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                Each pays: {formatCurrency(parseFloat(expenseAmount) / selectedGroup.members.length)}
              </p>
            )}
          </div>

          <div className="flex gap-3 pt-4">
            <Button variant="outline" className="flex-1" onClick={() => setShowAddExpenseModal(false)}>
              Cancel
            </Button>
            <Button
              className="flex-1"
              onClick={handleAddExpense}
              disabled={!expenseDescription || !expenseAmount || !paidBy}
            >
              Add Expense
            </Button>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  );
}
