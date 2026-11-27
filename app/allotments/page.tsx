'use client';

import React, { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  ArrowLeftRight,
  Clock,
  History,
  Users,
  Send,
  Sparkles,
} from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { IssueSidebar } from '@/components/allotments/IssueSidebar';
import { CurrentlyOwedTable } from '@/components/allotments/CurrentlyOwedTable';
import { AllotmentHistoryTable } from '@/components/allotments/AllotmentHistoryTable';
import { ByStudentView } from '@/components/allotments/ByStudentView';
import { ReturnDialog } from '@/components/allotments/ReturnDialog';
import { useInventoryStore } from '@/store/useInventoryStore';
import { useHydrated } from '@/lib/hydration';
import { Allotment } from '@/types';

function AllotmentsContent() {
  const searchParams = useSearchParams();
  const preselectedItem = searchParams?.get('item') || undefined;
  const initialTab = searchParams?.get('tab') || 'owed';

  const [activeTab, setActiveTab] = useState<string>(initialTab);
  const [returnAllotment, setReturnAllotment] = useState<Allotment | null>(null);
  const [isReturnOpen, setIsReturnOpen] = useState<boolean>(false);

  const allotments = useInventoryStore((state) => state.allotments);
  const students = useInventoryStore((state) => state.students);

  const handleOpenReturn = (allotment: Allotment) => {
    setReturnAllotment(allotment);
    setIsReturnOpen(true);
  };

  const activeCount = allotments.filter(
    (a) => a.status === 'ACTIVE' || a.status === 'OVERDUE'
  ).length;

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <ArrowLeftRight className="h-6 w-6 text-emerald-600" />
            Student Allotments & Returns
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Component borrowing ledger, return condition grading (Good/Damaged/Lost), and student accountability.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 px-3 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-900/60 font-semibold">
          {activeCount} Active Loans Pending
        </div>
      </div>

      {/* Main Layout: Fixed 340px Left Issue Sidebar + Right Content Area */}
      <div className="flex flex-col lg:flex-row items-start gap-6">
        {/* Left 340px Issue Sidebar */}
        <IssueSidebar preselectedItemCode={preselectedItem} />

        {/* Center / Right Tabs Container */}
        <div className="flex-1 w-full min-w-0 space-y-4">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <div className="flex items-center justify-between border-b pb-2">
              <TabsList className="bg-muted/60 p-1">
                <TabsTrigger value="owed" className="text-xs gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  Currently Owed ({activeCount})
                </TabsTrigger>
                <TabsTrigger value="history" className="text-xs gap-1.5">
                  <History className="h-3.5 w-3.5" />
                  Allotment History ({allotments.length})
                </TabsTrigger>
                <TabsTrigger value="students" className="text-xs gap-1.5">
                  <Users className="h-3.5 w-3.5" />
                  By Student ({students.length})
                </TabsTrigger>
              </TabsList>
            </div>

            {/* TAB 1: Currently Owed */}
            <TabsContent value="owed" className="m-0 space-y-4">
              <CurrentlyOwedTable
                allotments={allotments}
                onOpenReturn={handleOpenReturn}
              />
            </TabsContent>

            {/* TAB 2: History Log */}
            <TabsContent value="history" className="m-0 space-y-4">
              <AllotmentHistoryTable allotments={allotments} />
            </TabsContent>

            {/* TAB 3: By Student Directory */}
            <TabsContent value="students" className="m-0 space-y-4">
              <ByStudentView
                students={students}
                allotments={allotments}
                onOpenReturn={handleOpenReturn}
              />
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* 2-Tap Return Dialog */}
      <ReturnDialog
        open={isReturnOpen}
        onOpenChange={setIsReturnOpen}
        allotment={returnAllotment}
      />
    </div>
  );
}

export default function AllotmentsPage() {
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
    <Suspense fallback={<div className="p-8 text-xs text-muted-foreground">Loading allotments...</div>}>
      <AllotmentsContent />
    </Suspense>
  );
}
