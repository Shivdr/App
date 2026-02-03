'use client';

import { useState } from 'react';
import { Plus, TrendingUp, TrendingDown, PieChart, Calculator, IndianRupee } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { useStore } from '@/store/useStore';
import { formatCurrency, formatDate, calculatePercentage, calculateSIP } from '@/lib/utils';
import { Investment } from '@/types';

const INVESTMENT_TYPES = [
  { id: 'mutual_fund', name: 'Mutual Funds', icon: '📊', color: '#6366f1' },
  { id: 'stocks', name: 'Stocks', icon: '📈', color: '#10b981' },
  { id: 'fd', name: 'Fixed Deposits', icon: '🏦', color: '#f59e0b' },
  { id: 'ppf', name: 'PPF', icon: '🏛️', color: '#8b5cf6' },
  { id: 'nps', name: 'NPS', icon: '👴', color: '#06b6d4' },
  { id: 'gold', name: 'Gold', icon: '🪙', color: '#eab308' },
  { id: 'real_estate', name: 'Real Estate', icon: '🏠', color: '#ec4899' },
  { id: 'crypto', name: 'Crypto', icon: '₿', color: '#f97316' },
  { id: 'other', name: 'Other', icon: '💼', color: '#64748b' },
] as const;

export default function InvestmentsPage() {
  const { investments, addInvestment, deleteInvestment } = useStore();
  const [showAddModal, setShowAddModal] = useState(false);
  const [showSIPCalculator, setShowSIPCalculator] = useState(false);

  // Form state
  const [type, setType] = useState<Investment['type']>('mutual_fund');
  const [name, setName] = useState('');
  const [investedAmount, setInvestedAmount] = useState('');
  const [currentValue, setCurrentValue] = useState('');
  const [purchaseDate, setPurchaseDate] = useState(new Date().toISOString().split('T')[0]);

  // SIP Calculator state
  const [sipAmount, setSipAmount] = useState('5000');
  const [sipYears, setSipYears] = useState('10');
  const [sipReturn, setSipReturn] = useState('12');

  // Calculate totals
  const totalInvested = investments.reduce((sum, i) => sum + i.investedAmount, 0);
  const totalCurrentValue = investments.reduce((sum, i) => sum + i.currentValue, 0);
  const totalReturns = totalCurrentValue - totalInvested;
  const totalReturnPercentage = totalInvested > 0 ? ((totalReturns / totalInvested) * 100).toFixed(2) : '0';

  // Group by type
  const investmentsByType = investments.reduce((acc, inv) => {
    if (!acc[inv.type]) acc[inv.type] = [];
    acc[inv.type].push(inv);
    return acc;
  }, {} as Record<string, Investment[]>);

  // SIP Calculation
  const sipResult = calculateSIP(
    parseFloat(sipAmount) || 0,
    parseFloat(sipReturn) || 0,
    parseFloat(sipYears) || 0
  );

  const handleAddInvestment = () => {
    if (!name || !investedAmount || !currentValue) return;

    addInvestment({
      userId: '',
      type,
      name,
      investedAmount: parseFloat(investedAmount),
      currentValue: parseFloat(currentValue),
      purchaseDate: new Date(purchaseDate),
    });

    setName('');
    setInvestedAmount('');
    setCurrentValue('');
    setShowAddModal(false);
  };

  return (
    <DashboardLayout>
      {/* Portfolio Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-0">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-indigo-100 text-sm">Total Invested</p>
              <p className="text-2xl font-bold mt-1">{formatCurrency(totalInvested)}</p>
            </div>
            <IndianRupee className="w-8 h-8 text-indigo-200" />
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-emerald-500 to-green-600 text-white border-0">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-emerald-100 text-sm">Current Value</p>
              <p className="text-2xl font-bold mt-1">{formatCurrency(totalCurrentValue)}</p>
            </div>
            <TrendingUp className="w-8 h-8 text-emerald-200" />
          </div>
        </Card>

        <Card className={`bg-gradient-to-br ${totalReturns >= 0 ? 'from-green-500 to-emerald-600' : 'from-red-500 to-rose-600'} text-white border-0`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/80 text-sm">Total Returns</p>
              <p className="text-2xl font-bold mt-1">
                {totalReturns >= 0 ? '+' : ''}{formatCurrency(totalReturns)}
              </p>
            </div>
            {totalReturns >= 0 ? (
              <TrendingUp className="w-8 h-8 text-white/60" />
            ) : (
              <TrendingDown className="w-8 h-8 text-white/60" />
            )}
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-amber-500 to-orange-600 text-white border-0">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-amber-100 text-sm">Return %</p>
              <p className="text-2xl font-bold mt-1">{totalReturnPercentage}%</p>
            </div>
            <PieChart className="w-8 h-8 text-amber-200" />
          </div>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="flex gap-3 mb-6">
        <Button onClick={() => setShowAddModal(true)}>
          <Plus className="w-4 h-4" />
          Add Investment
        </Button>
        <Button variant="outline" onClick={() => setShowSIPCalculator(true)}>
          <Calculator className="w-4 h-4" />
          SIP Calculator
        </Button>
      </div>

      {/* Portfolio Allocation */}
      {investments.length > 0 && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Portfolio Allocation</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {Object.entries(investmentsByType).map(([typeId, items]) => {
                const typeInfo = INVESTMENT_TYPES.find((t) => t.id === typeId);
                const typeTotal = items.reduce((sum, i) => sum + i.currentValue, 0);
                const percentage = calculatePercentage(typeTotal, totalCurrentValue);

                return (
                  <div
                    key={typeId}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl"
                    style={{ backgroundColor: `${typeInfo?.color}15` }}
                  >
                    <span className="text-xl">{typeInfo?.icon}</span>
                    <div>
                      <p className="font-medium text-sm" style={{ color: typeInfo?.color }}>
                        {typeInfo?.name}
                      </p>
                      <p className="text-xs text-gray-500">{percentage}%</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Investments List */}
      {investments.length > 0 ? (
        <div className="space-y-6">
          {Object.entries(investmentsByType).map(([typeId, items]) => {
            const typeInfo = INVESTMENT_TYPES.find((t) => t.id === typeId);

            return (
              <div key={typeId}>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <span className="text-2xl">{typeInfo?.icon}</span>
                  {typeInfo?.name}
                </h3>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {items.map((investment) => {
                    const returns = investment.currentValue - investment.investedAmount;
                    const returnPercent = ((returns / investment.investedAmount) * 100).toFixed(2);
                    const isPositive = returns >= 0;

                    return (
                      <Card key={investment.id} hover>
                        <CardContent className="pt-6">
                          <div className="flex items-start justify-between mb-4">
                            <div>
                              <h4 className="font-semibold text-gray-900 dark:text-white">
                                {investment.name}
                              </h4>
                              <p className="text-sm text-gray-500 dark:text-gray-400">
                                Purchased {formatDate(investment.purchaseDate)}
                              </p>
                            </div>
                            <div
                              className={`px-2 py-1 rounded-lg text-xs font-medium ${
                                isPositive
                                  ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                                  : 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300'
                              }`}
                            >
                              {isPositive ? '+' : ''}{returnPercent}%
                            </div>
                          </div>

                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-500 dark:text-gray-400">Invested</span>
                              <span className="font-medium">{formatCurrency(investment.investedAmount)}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-500 dark:text-gray-400">Current Value</span>
                              <span className="font-medium">{formatCurrency(investment.currentValue)}</span>
                            </div>
                            <div className="flex justify-between text-sm pt-2 border-t border-gray-100 dark:border-gray-800">
                              <span className="text-gray-500 dark:text-gray-400">Returns</span>
                              <span className={`font-semibold ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                                {isPositive ? '+' : ''}{formatCurrency(returns)}
                              </span>
                            </div>
                          </div>

                          <div className="mt-4 flex gap-2">
                            <Button variant="ghost" size="sm" className="flex-1">
                              Update
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="flex-1 text-red-500"
                              onClick={() => deleteInvestment(investment.id)}
                            >
                              Delete
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <TrendingUp className="w-16 h-16 mx-auto mb-4 text-gray-300 dark:text-gray-700" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No investments tracked yet
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              Start tracking your investments to see your portfolio grow
            </p>
            <Button onClick={() => setShowAddModal(true)}>
              <Plus className="w-4 h-4" />
              Add Your First Investment
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Add Investment Modal */}
      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add Investment" size="md">
        <div className="space-y-4">
          <Select
            label="Investment Type"
            value={type}
            onChange={(e) => setType(e.target.value as Investment['type'])}
            options={INVESTMENT_TYPES.map((t) => ({ value: t.id, label: `${t.icon} ${t.name}` }))}
          />

          <Input
            label="Investment Name"
            placeholder="e.g., HDFC Flexi Cap Fund"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <Input
            label="Amount Invested"
            type="number"
            placeholder="50000"
            value={investedAmount}
            onChange={(e) => setInvestedAmount(e.target.value)}
            leftIcon={<span>₹</span>}
          />

          <Input
            label="Current Value"
            type="number"
            placeholder="55000"
            value={currentValue}
            onChange={(e) => setCurrentValue(e.target.value)}
            leftIcon={<span>₹</span>}
          />

          <Input
            label="Purchase Date"
            type="date"
            value={purchaseDate}
            onChange={(e) => setPurchaseDate(e.target.value)}
          />

          <div className="flex gap-3 pt-4">
            <Button variant="outline" className="flex-1" onClick={() => setShowAddModal(false)}>
              Cancel
            </Button>
            <Button className="flex-1" onClick={handleAddInvestment} disabled={!name || !investedAmount || !currentValue}>
              Add Investment
            </Button>
          </div>
        </div>
      </Modal>

      {/* SIP Calculator Modal */}
      <Modal isOpen={showSIPCalculator} onClose={() => setShowSIPCalculator(false)} title="SIP Calculator" size="md">
        <div className="space-y-4">
          <Input
            label="Monthly Investment"
            type="number"
            placeholder="5000"
            value={sipAmount}
            onChange={(e) => setSipAmount(e.target.value)}
            leftIcon={<span>₹</span>}
          />

          <Input
            label="Investment Period (Years)"
            type="number"
            placeholder="10"
            value={sipYears}
            onChange={(e) => setSipYears(e.target.value)}
          />

          <Input
            label="Expected Annual Return (%)"
            type="number"
            placeholder="12"
            value={sipReturn}
            onChange={(e) => setSipReturn(e.target.value)}
            rightIcon={<span>%</span>}
          />

          <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950 dark:to-purple-950">
            <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Results</h4>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Total Investment</span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {formatCurrency(sipResult.totalInvested)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Expected Returns</span>
                <span className="font-semibold text-green-600">
                  +{formatCurrency(sipResult.expectedReturns)}
                </span>
              </div>
              <div className="flex justify-between pt-3 border-t border-indigo-200 dark:border-indigo-800">
                <span className="text-gray-600 dark:text-gray-400">Total Value</span>
                <span className="font-bold text-xl text-indigo-600">
                  {formatCurrency(sipResult.totalValue)}
                </span>
              </div>
            </div>
          </div>

          <Button className="w-full" onClick={() => setShowSIPCalculator(false)}>
            Close
          </Button>
        </div>
      </Modal>
    </DashboardLayout>
  );
}
