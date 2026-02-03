'use client';

import { useState } from 'react';
import { User, Bell, Shield, Palette, Globe, Download, Trash2, LogOut, ChevronRight, Moon, Sun } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { useStore } from '@/store/useStore';

export default function SettingsPage() {
  const { user, updateUser, theme, setTheme, transactions, budgets, goals, investments, bills } = useStore();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [currency, setCurrency] = useState(user?.currency || 'INR');
  const [language, setLanguage] = useState(user?.language || 'en');

  const handleSaveProfile = () => {
    updateUser({ name, email, currency, language: language as 'en' | 'hi' });
  };

  const handleExportData = () => {
    const data = {
      user,
      transactions,
      budgets,
      goals,
      investments,
      bills,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dhansathi-export-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
  };

  const handleClearData = () => {
    if (confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
      localStorage.removeItem('dhansathi-storage');
      window.location.reload();
    }
  };

  const settingsSections = [
    {
      title: 'Profile',
      icon: User,
      content: (
        <div className="space-y-4">
          <Input
            label="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
          />
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
          />
          <Button onClick={handleSaveProfile}>Save Changes</Button>
        </div>
      ),
    },
    {
      title: 'Preferences',
      icon: Globe,
      content: (
        <div className="space-y-4">
          <Select
            label="Currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            options={[
              { value: 'INR', label: '₹ Indian Rupee (INR)' },
              { value: 'USD', label: '$ US Dollar (USD)' },
              { value: 'EUR', label: '€ Euro (EUR)' },
              { value: 'GBP', label: '£ British Pound (GBP)' },
            ]}
          />
          <Select
            label="Language"
            value={language}
            onChange={(e) => setLanguage(e.target.value as 'en' | 'hi')}
            options={[
              { value: 'en', label: 'English' },
              { value: 'hi', label: 'हिंदी (Hindi)' },
            ]}
          />
          <Button onClick={handleSaveProfile}>Save Preferences</Button>
        </div>
      ),
    },
    {
      title: 'Appearance',
      icon: Palette,
      content: (
        <div className="space-y-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Choose your preferred theme</p>
          <div className="grid grid-cols-3 gap-3">
            {[
              { id: 'light', name: 'Light', icon: Sun },
              { id: 'dark', name: 'Dark', icon: Moon },
              { id: 'system', name: 'System', icon: Palette },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTheme(t.id as 'light' | 'dark' | 'system')}
                className={`p-4 rounded-xl border-2 transition-all ${
                  theme === t.id
                    ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                }`}
              >
                <t.icon className={`w-6 h-6 mx-auto mb-2 ${theme === t.id ? 'text-indigo-600' : 'text-gray-400'}`} />
                <p className={`text-sm font-medium ${theme === t.id ? 'text-indigo-600' : 'text-gray-600 dark:text-gray-400'}`}>
                  {t.name}
                </p>
              </button>
            ))}
          </div>
        </div>
      ),
    },
    {
      title: 'Notifications',
      icon: Bell,
      content: (
        <div className="space-y-4">
          {[
            { id: 'bill-reminder', label: 'Bill payment reminders', description: 'Get notified before bills are due' },
            { id: 'budget-alert', label: 'Budget alerts', description: 'Alert when approaching budget limit' },
            { id: 'goal-progress', label: 'Goal milestones', description: 'Celebrate when you reach goal milestones' },
            { id: 'weekly-summary', label: 'Weekly summary', description: 'Get a weekly spending summary' },
          ].map((notification) => (
            <div key={notification.id} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-gray-800">
              <div>
                <p className="font-medium text-gray-900 dark:text-white">{notification.label}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">{notification.description}</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" defaultChecked className="sr-only peer" />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 dark:peer-focus:ring-indigo-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-indigo-600"></div>
              </label>
            </div>
          ))}
        </div>
      ),
    },
    {
      title: 'Security',
      icon: Shield,
      content: (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900 dark:text-white">App Lock</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Require PIN or biometrics to open app</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 dark:peer-focus:ring-indigo-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-indigo-600"></div>
              </label>
            </div>
          </div>
          <Button variant="outline" className="w-full justify-between">
            Change Password
            <ChevronRight className="w-4 h-4" />
          </Button>
          <Button variant="outline" className="w-full justify-between">
            Two-Factor Authentication
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      ),
    },
    {
      title: 'Data Management',
      icon: Download,
      content: (
        <div className="space-y-4">
          <Button variant="outline" className="w-full justify-between" onClick={handleExportData}>
            <span className="flex items-center gap-2">
              <Download className="w-4 h-4" />
              Export All Data
            </span>
            <span className="text-sm text-gray-500">JSON</span>
          </Button>
          <Button variant="outline" className="w-full justify-between text-red-500 hover:bg-red-50 dark:hover:bg-red-950" onClick={handleClearData}>
            <span className="flex items-center gap-2">
              <Trash2 className="w-4 h-4" />
              Clear All Data
            </span>
          </Button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>
          <p className="text-gray-500 dark:text-gray-400">Manage your account and preferences</p>
        </div>

        <div className="space-y-6">
          {settingsSections.map((section) => (
            <Card key={section.title}>
              <CardHeader className="flex flex-row items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center">
                  <section.icon className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                </div>
                <CardTitle>{section.title}</CardTitle>
              </CardHeader>
              <CardContent>{section.content}</CardContent>
            </Card>
          ))}

          {/* Logout */}
          <Card className="border-red-200 dark:border-red-900">
            <CardContent className="py-4">
              <Button variant="ghost" className="w-full text-red-500 hover:bg-red-50 dark:hover:bg-red-950">
                <LogOut className="w-4 h-4" />
                Log Out
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* App Info */}
        <div className="mt-8 text-center text-sm text-gray-500 dark:text-gray-400">
          <p>DhanSathi v1.0.0</p>
          <p className="mt-1">Made with ❤️ in India</p>
        </div>
      </div>
    </DashboardLayout>
  );
}
