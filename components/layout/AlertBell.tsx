'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Bell, AlertTriangle, Clock, Wrench, ChevronRight, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { useInventoryStore } from '@/store/useInventoryStore';
import { useHydrated } from '@/lib/hydration';
import { computeItemStock } from '@/lib/stock';
import { cn } from '@/lib/utils';
import { formatRelativeTime } from '@/lib/format';

export function AlertBell() {
  const router = useRouter();
  const hydrated = useHydrated();
  const [open, setOpen] = useState(false);

  const items = useInventoryStore((state) => state.items);
  const ledger = useInventoryStore((state) => state.ledger);
  const allotments = useInventoryStore((state) => state.allotments);
  const faulty = useInventoryStore((state) => state.faulty);

  if (!hydrated) {
    return (
      <Button variant="ghost" size="iconSm" className="relative text-muted-foreground">
        <Bell className="h-4 w-4" />
      </Button>
    );
  }

  // 1. Low & Out of stock items
  const lowStockAlerts = items
    .map((item) => {
      const stock = computeItemStock(item.code, ledger);
      return { item, stock };
    })
    .filter(({ item, stock }) => item.active && stock.available <= item.minStock)
    .sort((a, b) => a.stock.available - b.stock.available);

  // 2. Overdue allotments
  const overdueAlerts = allotments.filter((a) => a.status === 'OVERDUE' || (a.status === 'ACTIVE' && new Date(a.dueDate) < new Date()));

  // 3. Faulty items awaiting repair
  const faultyAlerts = faulty.filter((f) => f.status === 'Awaiting repair' || f.status === 'Under maintenance');

  const totalAlertCount = lowStockAlerts.length + overdueAlerts.length + faultyAlerts.length;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="iconSm"
          className="relative text-muted-foreground hover:text-foreground"
          aria-label={`Alerts: ${totalAlertCount} unread items`}
        >
          <Bell className="h-4 w-4" />
          {totalAlertCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 h-4 min-w-[1rem] px-1 rounded-full bg-rose-500 text-white font-bold text-[10px] flex items-center justify-center animate-pulse-subtle">
              {totalAlertCount > 9 ? '9+' : totalAlertCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent align="end" className="w-80 sm:w-96 p-0 shadow-xl border-border">
        <div className="p-3.5 border-b border-border flex items-center justify-between bg-muted/30">
          <div>
            <h4 className="text-xs font-bold text-foreground flex items-center gap-1.5">
              <Bell className="h-3.5 w-3.5 text-brand-600" />
              Operational Alerts
            </h4>
            <p className="text-[11px] text-muted-foreground">
              {totalAlertCount === 0
                ? 'All lab systems healthy'
                : `${totalAlertCount} item(s) require attention`}
            </p>
          </div>
          {totalAlertCount > 0 && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/10 text-rose-600 dark:text-rose-400">
              {totalAlertCount} Actionable
            </span>
          )}
        </div>

        <Tabs defaultValue="all" className="w-full">
          <div className="px-3 pt-2 bg-muted/10 border-b border-border">
            <TabsList className="grid grid-cols-4 h-7 text-[11px]">
              <TabsTrigger value="all" className="text-[10px] py-1">
                All ({totalAlertCount})
              </TabsTrigger>
              <TabsTrigger value="stock" className="text-[10px] py-1">
                Stock ({lowStockAlerts.length})
              </TabsTrigger>
              <TabsTrigger value="overdue" className="text-[10px] py-1">
                Loans ({overdueAlerts.length})
              </TabsTrigger>
              <TabsTrigger value="faulty" className="text-[10px] py-1">
                Faulty ({faultyAlerts.length})
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="max-h-72 overflow-y-auto p-2 divide-y divide-border/60">
            {/* ALL TAB */}
            <TabsContent value="all" className="m-0 space-y-1">
              {totalAlertCount === 0 ? (
                <EmptyAlertState />
              ) : (
                <>
                  {lowStockAlerts.slice(0, 3).map(({ item, stock }) => (
                    <StockAlertRow
                      key={item.code}
                      item={item}
                      available={stock.available}
                      onSelect={() => {
                        setOpen(false);
                        router.push(`/inventory/${item.code}`);
                      }}
                    />
                  ))}
                  {overdueAlerts.slice(0, 3).map((allotment) => (
                    <OverdueAlertRow
                      key={allotment.id}
                      allotment={allotment}
                      onSelect={() => {
                        setOpen(false);
                        router.push('/allotments');
                      }}
                    />
                  ))}
                  {faultyAlerts.slice(0, 2).map((faultyRecord) => (
                    <FaultyAlertRow
                      key={faultyRecord.id}
                      record={faultyRecord}
                      onSelect={() => {
                        setOpen(false);
                        router.push('/inventory?tab=faulty');
                      }}
                    />
                  ))}
                </>
              )}
            </TabsContent>

            {/* STOCK TAB */}
            <TabsContent value="stock" className="m-0 space-y-1">
              {lowStockAlerts.length === 0 ? (
                <EmptyAlertState label="No items below minimum stock threshold." />
              ) : (
                lowStockAlerts.map(({ item, stock }) => (
                  <StockAlertRow
                    key={item.code}
                    item={item}
                    available={stock.available}
                    onSelect={() => {
                      setOpen(false);
                      router.push(`/inventory/${item.code}`);
                    }}
                  />
                ))
              )}
            </TabsContent>

            {/* OVERDUE TAB */}
            <TabsContent value="overdue" className="m-0 space-y-1">
              {overdueAlerts.length === 0 ? (
                <EmptyAlertState label="No overdue student allotments currently." />
              ) : (
                overdueAlerts.map((allotment) => (
                  <OverdueAlertRow
                    key={allotment.id}
                    allotment={allotment}
                    onSelect={() => {
                      setOpen(false);
                      router.push('/allotments');
                    }}
                  />
                ))
              )}
            </TabsContent>

            {/* FAULTY TAB */}
            <TabsContent value="faulty" className="m-0 space-y-1">
              {faultyAlerts.length === 0 ? (
                <EmptyAlertState label="No faulty equipment awaiting repair." />
              ) : (
                faultyAlerts.map((record) => (
                  <FaultyAlertRow
                    key={record.id}
                    record={record}
                    onSelect={() => {
                      setOpen(false);
                      router.push('/inventory?tab=faulty');
                    }}
                  />
                ))
              )}
            </TabsContent>
          </div>
        </Tabs>

        <div className="p-2 border-t border-border bg-muted/20 flex items-center justify-between text-[11px]">
          <Link
            href="/reports"
            onClick={() => setOpen(false)}
            className="text-brand-600 hover:text-brand-700 dark:text-brand-400 font-medium flex items-center gap-1"
          >
            Replenishment Report <ChevronRight className="h-3 w-3" />
          </Link>
          <span className="text-muted-foreground text-[10px]">Real-time ledger derived</span>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function EmptyAlertState({ label = 'No pending alerts at this time.' }: { label?: string }) {
  return (
    <div className="py-8 text-center flex flex-col items-center justify-center text-muted-foreground">
      <CheckCircle2 className="h-7 w-7 text-emerald-500 mb-1.5 opacity-80" />
      <span className="text-xs font-semibold text-foreground">All Good!</span>
      <p className="text-[11px] mt-0.5 max-w-xs">{label}</p>
    </div>
  );
}

function StockAlertRow({
  item,
  available,
  onSelect,
}: {
  item: { code: string; name: string; minStock: number; unit: string };
  available: number;
  onSelect: () => void;
}) {
  const isZero = available === 0;

  return (
    <button
      onClick={onSelect}
      className="w-full text-left p-2 rounded-md hover:bg-accent/80 transition-colors flex items-start gap-2.5 group cursor-pointer"
    >
      <div
        className={cn(
          'h-7 w-7 rounded-md flex items-center justify-center shrink-0 mt-0.5',
          isZero ? 'bg-rose-500/10 text-rose-600' : 'bg-amber-500/10 text-amber-600'
        )}
      >
        <AlertTriangle className="h-3.5 w-3.5" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-1">
          <span className="font-mono text-[10px] text-muted-foreground font-semibold">{item.code}</span>
          <span
            className={cn(
              'text-[10px] font-bold px-1.5 py-0.2 rounded-full',
              isZero ? 'bg-rose-500/15 text-rose-600' : 'bg-amber-500/15 text-amber-600'
            )}
          >
            {isZero ? 'Out of stock' : `${available} / ${item.minStock} min`}
          </span>
        </div>
        <p className="text-xs font-medium text-foreground truncate group-hover:text-brand-600 transition-colors">
          {item.name}
        </p>
      </div>
    </button>
  );
}

function OverdueAlertRow({
  allotment,
  onSelect,
}: {
  allotment: { id: string; studentName: string; itemName: string; dueDate: string; qtyPending: number };
  onSelect: () => void;
}) {
  return (
    <button
      onClick={onSelect}
      className="w-full text-left p-2 rounded-md hover:bg-accent/80 transition-colors flex items-start gap-2.5 group cursor-pointer"
    >
      <div className="h-7 w-7 rounded-md bg-rose-500/10 text-rose-600 flex items-center justify-center shrink-0 mt-0.5">
        <Clock className="h-3.5 w-3.5" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-1">
          <span className="text-[10px] text-rose-600 font-bold uppercase tracking-wider">Overdue Loan</span>
          <span className="text-[10px] text-muted-foreground">{formatRelativeTime(allotment.dueDate)}</span>
        </div>
        <p className="text-xs font-medium text-foreground truncate group-hover:text-brand-600 transition-colors">
          {allotment.studentName} ({allotment.qtyPending}x {allotment.itemName})
        </p>
      </div>
    </button>
  );
}

function FaultyAlertRow({
  record,
  onSelect,
}: {
  record: { id: string; itemName: string; reason: string; status: string; assetTag?: string };
  onSelect: () => void;
}) {
  return (
    <button
      onClick={onSelect}
      className="w-full text-left p-2 rounded-md hover:bg-accent/80 transition-colors flex items-start gap-2.5 group cursor-pointer"
    >
      <div className="h-7 w-7 rounded-md bg-purple-500/10 text-purple-600 flex items-center justify-center shrink-0 mt-0.5">
        <Wrench className="h-3.5 w-3.5" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-1">
          <span className="text-[10px] text-purple-600 font-bold uppercase tracking-wider">
            {record.assetTag || 'Faulty Unit'}
          </span>
          <span className="text-[10px] text-muted-foreground">{record.status}</span>
        </div>
        <p className="text-xs font-medium text-foreground truncate group-hover:text-brand-600 transition-colors">
          {record.itemName} - {record.reason}
        </p>
      </div>
    </button>
  );
}
