'use client';

import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { GlobalScanDialog } from './GlobalScanDialog';
import { HelpDialog } from './HelpDialog';

export function AppShell({ children }: { children: React.ReactNode }) {
  const [scanOpen, setScanOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-background text-foreground antialiased selection:bg-brand-500/20 selection:text-brand-600">
      {/* Sidebar Navigation */}
      <Sidebar onOpenHelp={() => setHelpOpen(true)} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <Topbar
          onOpenScan={() => setScanOpen(true)}
          onOpenHelp={() => setHelpOpen(true)}
        />

        {/* Page Body */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto space-y-6">
            {children}
          </div>
        </main>
      </div>

      {/* Global Command Palette & Scan Dialog */}
      <GlobalScanDialog open={scanOpen} onOpenChange={setScanOpen} />

      {/* 5S Protocol Help Dialog */}
      <HelpDialog open={helpOpen} onOpenChange={setHelpOpen} />
    </div>
  );
}
