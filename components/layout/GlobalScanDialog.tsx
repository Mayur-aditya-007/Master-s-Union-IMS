'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  QrCode,
  Layers,
  ArrowLeftRight,
  BarChart3,
  Settings,
  User,
  ArrowRight,
  Barcode,
  Package,
} from 'lucide-react';
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandSeparator,
} from '@/components/ui/command';
import { useInventoryStore } from '@/store/useInventoryStore';
import { useHydrated } from '@/lib/hydration';
import { computeItemStock } from '@/lib/stock';
import { getZone } from '@/lib/codes';

interface GlobalScanDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function GlobalScanDialog({ open, onOpenChange }: GlobalScanDialogProps) {
  const router = useRouter();
  const hydrated = useHydrated();

  const items = useInventoryStore((state) => state.items);
  const ledger = useInventoryStore((state) => state.ledger);
  const students = useInventoryStore((state) => state.students);

  // Keyboard shortcut listener (Cmd+K / Ctrl+K)
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        onOpenChange(!open);
      }
    };

    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, [open, onOpenChange]);

  if (!hydrated) return null;

  const handleSelectItem = (code: string) => {
    onOpenChange(false);
    router.push(`/inventory/${code}`);
  };

  const handleSelectStudent = (studentId: string) => {
    onOpenChange(false);
    router.push(`/allotments?student=${studentId}`);
  };

  const handleNavigate = (path: string) => {
    onOpenChange(false);
    router.push(path);
  };

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <div className="flex items-center px-3 border-b border-border bg-muted/20">
        <Barcode className="h-4 w-4 mr-2 text-brand-600 shrink-0" />
        <span className="text-[11px] font-semibold text-muted-foreground mr-1">Scan or Type:</span>
      </div>

      <CommandInput placeholder="Search item code (e.g. MCU-001), name, student, or page..." />

      <CommandList className="max-h-[380px]">
        <CommandEmpty className="py-6 text-center text-xs text-muted-foreground">
          No matching items, students, or commands found.
        </CommandEmpty>

        {/* 1. Quick Navigation */}
        <CommandGroup heading="Lab Workspaces">
          <CommandItem onSelect={() => handleNavigate('/inventory')}>
            <Layers className="mr-2 h-4 w-4 text-brand-600" />
            <span>Inventory Catalog & Stock</span>
          </CommandItem>
          <CommandItem onSelect={() => handleNavigate('/allotments')}>
            <ArrowLeftRight className="mr-2 h-4 w-4 text-emerald-600" />
            <span>Student Allotments & Returns</span>
          </CommandItem>
          <CommandItem onSelect={() => handleNavigate('/reports')}>
            <BarChart3 className="mr-2 h-4 w-4 text-blue-600" />
            <span>Consumption & Audit Reports</span>
          </CommandItem>
          <CommandItem onSelect={() => handleNavigate('/settings')}>
            <Settings className="mr-2 h-4 w-4 text-slate-500" />
            <span>Lab Preferences & System Settings</span>
          </CommandItem>
        </CommandGroup>

        <CommandSeparator />

        {/* 2. Inventory Items */}
        <CommandGroup heading="Equipment & Consumables">
          {items.slice(0, 20).map((item) => {
            const stock = computeItemStock(item.code, ledger);
            const zone = getZone(item.zone);
            const isOut = stock.available === 0;

            return (
              <CommandItem
                key={item.code}
                value={`${item.code} ${item.name} ${item.category} ${item.zone} ${item.bin}`}
                onSelect={() => handleSelectItem(item.code)}
                className="flex items-center justify-between py-2"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: zone.color }}
                  />
                  <div className="flex flex-col min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-foreground">
                        {item.code}
                      </span>
                      <span className="text-xs text-muted-foreground truncate">
                        {item.name}
                      </span>
                    </div>
                    <span className="text-[10px] text-muted-foreground/80">
                      {item.zone} • {item.bin} • ₹{item.unitCost}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                      isOut
                        ? 'bg-rose-500/15 text-rose-600'
                        : stock.available <= item.minStock
                        ? 'bg-amber-500/15 text-amber-600'
                        : 'bg-emerald-500/15 text-emerald-600'
                    }`}
                  >
                    {stock.available} {item.unit}
                  </span>
                  <ArrowRight className="h-3 w-3 text-muted-foreground/60" />
                </div>
              </CommandItem>
            );
          })}
        </CommandGroup>

        <CommandSeparator />

        {/* 3. Students */}
        <CommandGroup heading="Masters' Union Cohort Directory">
          {students.map((student) => (
            <CommandItem
              key={student.id}
              value={`${student.name} ${student.rollNo} ${student.program} ${student.batch}`}
              onSelect={() => handleSelectStudent(student.id)}
              className="flex items-center justify-between py-2"
            >
              <div className="flex items-center gap-2.5">
                <div className="h-6 w-6 rounded-full bg-brand-500/10 text-brand-600 flex items-center justify-center font-bold text-[10px] shrink-0">
                  <User className="h-3 w-3" />
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-medium text-foreground">{student.name}</span>
                  <span className="text-[10px] text-muted-foreground">
                    {student.rollNo} • {student.program} {student.batch}
                  </span>
                </div>
              </div>

              {student.activeAllotmentsCount > 0 && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-brand-500/10 text-brand-600">
                  {student.activeAllotmentsCount} Active Loan(s)
                </span>
              )}
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
