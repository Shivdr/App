'use client';

import { ReactNode } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';

interface DashboardLayoutProps {
  children: ReactNode;
  onAddTransaction?: () => void;
}

export function DashboardLayout({ children, onAddTransaction }: DashboardLayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Sidebar />
      <div className="lg:pl-64">
        <Header onAddTransaction={onAddTransaction} />
        <main className="p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
