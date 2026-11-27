'use client';

import React, { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  BarChart3,
  Flame,
  Calendar,
  ShoppingCart,
  TrendingUp,
  History,
  FileText,
} from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ConsumptionForm } from '@/components/reports/ConsumptionForm';
import { DailyReport } from '@/components/reports/DailyReport';
import { ReorderList } from '@/components/reports/ReorderList';
import { AnalyticsCharts } from '@/components/reports/AnalyticsCharts';
import { LedgerTable } from '@/components/reports/LedgerTable';
import { useHydrated } from '@/lib/hydration';

function ReportsContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams?.get('tab') || 'analytics';

  const [activeTab, setActiveTab] = useState<string>(initialTab);

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <BarChart3 className="h-6 w-6 text-brand-600" />
            Reports, Analytics &amp; Operations
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Shift auditing, consumable consumption logs, procurement reorders, and movement ledger.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <div className="flex items-center justify-between border-b pb-2 overflow-x-auto">
          <TabsList className="bg-muted/60 p-1">
            <TabsTrigger value="analytics" className="text-xs gap-1.5">
              <TrendingUp className="h-3.5 w-3.5" />
              Analytics &amp; AI
            </TabsTrigger>
            <TabsTrigger value="consumption" className="text-xs gap-1.5">
              <Flame className="h-3.5 w-3.5" />
              Daily Consumption
            </TabsTrigger>
            <TabsTrigger value="summary" className="text-xs gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              Shift Summary
            </TabsTrigger>
            <TabsTrigger value="replenishment" className="text-xs gap-1.5">
              <ShoppingCart className="h-3.5 w-3.5" />
              Replenishment &amp; POs
            </TabsTrigger>
            <TabsTrigger value="ledger" className="text-xs gap-1.5">
              <History className="h-3.5 w-3.5" />
              Movement Ledger
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Tab 1: Analytics & Visualizations */}
        <TabsContent value="analytics" className="m-0 space-y-4">
          <AnalyticsCharts />
        </TabsContent>

        {/* Tab 2: Daily Consumption Logging */}
        <TabsContent value="consumption" className="m-0 space-y-4">
          <ConsumptionForm />
        </TabsContent>

        {/* Tab 3: Shift Summary Print Audit */}
        <TabsContent value="summary" className="m-0 space-y-4">
          <DailyReport />
        </TabsContent>

        {/* Tab 4: Replenishment & Purchase Orders */}
        <TabsContent value="replenishment" className="m-0 space-y-4">
          <ReorderList />
        </TabsContent>

        {/* Tab 5: Complete Master Movement Ledger */}
        <TabsContent value="ledger" className="m-0 space-y-4">
          <LedgerTable />
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default function ReportsPage() {
  const hydrated = useHydrated();

  if (!hydrated) {
    return (
      <div className="p-8 space-y-4 animate-pulse">
        <div className="h-8 w-64 bg-muted rounded" />
        <div className="h-96 bg-muted rounded-xl" />
      </div>
    );
  }

  return (
    <Suspense fallback={<div className="p-8 text-xs text-muted-foreground">Loading reports...</div>}>
      <ReportsContent />
    </Suspense>
  );
}
