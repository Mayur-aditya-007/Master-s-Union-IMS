'use client';

import React from 'react';
import { Package, IndianRupee, AlertTriangle, Archive, Wrench, ArrowUpRight } from 'lucide-react';
import { useInventoryStore } from '@/store/useInventoryStore';
import { useHydrated } from '@/lib/hydration';
import { formatINR } from '@/lib/format';

interface KpiCardsProps {
  onSelectTab?: (tab: string) => void;
  onFilterStatus?: (status: string) => void;
}

export function KpiCards({ onSelectTab, onFilterStatus }: KpiCardsProps) {
  const hydrated = useHydrated();
  const getLabKpis = useInventoryStore((state) => state.getLabKpis);
  const items = useInventoryStore((state) => state.items);

  if (!hydrated) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-24 rounded-lg border border-border bg-card p-3.5 animate-pulse space-y-2">
            <div className="h-3 w-20 bg-muted rounded" />
            <div className="h-6 w-24 bg-muted rounded" />
            <div className="h-2.5 w-16 bg-muted rounded" />
          </div>
        ))}
      </div>
    );
  }

  const kpis = getLabKpis();
  const componentCount = items.filter((i) => i.kind === 'component').length;
  const consumableCount = items.filter((i) => i.kind === 'consumable').length;

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
      {/* 1. Total Catalog SKUs */}
      <div
        onClick={() => onSelectTab && onSelectTab('catalog')}
        className="group relative cursor-pointer rounded-lg border border-border bg-card p-3.5 shadow-xs transition-all hover:border-brand-300 dark:hover:border-brand-700 hover:shadow-sm"
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            Total SKUs
          </span>
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-brand-50 text-brand-600 dark:bg-brand-950/40 dark:text-brand-400">
            <Package className="h-3.5 w-3.5" />
          </div>
        </div>
        <div className="mt-2 flex items-baseline gap-1.5">
          <span className="text-xl font-bold tracking-tight text-foreground">{kpis.totalSkus}</span>
          <span className="text-[11px] text-muted-foreground">items</span>
        </div>
        <p className="mt-1 text-[11px] text-muted-foreground">
          <span className="font-medium text-slate-700 dark:text-slate-300">{componentCount}</span> comp ·{' '}
          <span className="font-medium text-slate-700 dark:text-slate-300">{consumableCount}</span> cons
        </p>
      </div>

      {/* 2. Total Valuation */}
      <div className="group relative rounded-lg border border-border bg-card p-3.5 shadow-xs transition-all hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            Inventory Value
          </span>
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
            <IndianRupee className="h-3.5 w-3.5" />
          </div>
        </div>
        <div className="mt-2 flex items-baseline gap-1">
          <span className="text-xl font-bold tracking-tight text-foreground">
            {formatINR(kpis.totalInventoryValue ?? kpis.totalInventoryCapital ?? kpis.totalStockValue ?? 0)}
          </span>
        </div>
        <p className="mt-1 text-[11px] text-muted-foreground">
          {(kpis.totalUnitsCount ?? 0).toLocaleString('en-IN')} units in stock
        </p>
      </div>

      {/* 3. Below Minimum Threshold */}
      <div
        onClick={() => {
          if (onSelectTab) onSelectTab('catalog');
          if (onFilterStatus) onFilterStatus('LOW');
        }}
        className={`group relative cursor-pointer rounded-lg border p-3.5 shadow-xs transition-all hover:shadow-sm ${
          kpis.belowMinCount > 0
            ? 'border-amber-200 bg-amber-50/30 dark:border-amber-900/40 dark:bg-amber-950/10 hover:border-amber-400'
            : 'border-border bg-card hover:border-slate-300'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium uppercase tracking-wider text-amber-700 dark:text-amber-400">
            Below Min Threshold
          </span>
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300">
            <AlertTriangle className="h-3.5 w-3.5" />
          </div>
        </div>
        <div className="mt-2 flex items-baseline gap-1.5">
          <span className="text-xl font-bold tracking-tight text-amber-700 dark:text-amber-400">
            {kpis.belowMinCount}
          </span>
          <span className="text-[11px] text-amber-600 dark:text-amber-500">needs reorder</span>
        </div>
        <p className="mt-1 flex items-center gap-1 text-[11px] text-amber-700/80 dark:text-amber-400/80 font-medium">
          Filter low stock <ArrowUpRight className="h-3 w-3 inline" />
        </p>
      </div>

      {/* 4. Dead Stock */}
      <div
        onClick={() => onSelectTab && onSelectTab('deadstock')}
        className={`group relative cursor-pointer rounded-lg border p-3.5 shadow-xs transition-all hover:shadow-sm ${
          kpis.deadStockCount > 0
            ? 'border-rose-200 bg-rose-50/20 dark:border-rose-900/40 dark:bg-rose-950/10 hover:border-rose-400'
            : 'border-border bg-card hover:border-slate-300'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium uppercase tracking-wider text-rose-700 dark:text-rose-400">
            Dead Stock (&gt;90d)
          </span>
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300">
            <Archive className="h-3.5 w-3.5" />
          </div>
        </div>
        <div className="mt-2 flex items-baseline gap-1.5">
          <span className="text-xl font-bold tracking-tight text-rose-700 dark:text-rose-400">
            {kpis.deadStockCount}
          </span>
          <span className="text-[11px] text-rose-600 dark:text-rose-500">idle SKUs</span>
        </div>
        <p className="mt-1 text-[11px] text-muted-foreground">
          <span className="font-semibold text-rose-600 dark:text-rose-400">
            {formatINR(kpis.deadStockCapital ?? kpis.deadStockValue ?? 0)}
          </span>{' '}
          locked capital
        </p>
      </div>

      {/* 5. Faulty Equipment */}
      <div
        onClick={() => onSelectTab && onSelectTab('faulty')}
        className={`group relative cursor-pointer rounded-lg border p-3.5 shadow-xs transition-all hover:shadow-sm ${
          (kpis.faultyCount || kpis.faultyUnitsCount) > 0
            ? 'border-indigo-200 bg-indigo-50/20 dark:border-indigo-900/40 dark:bg-indigo-950/10 hover:border-indigo-400'
            : 'border-border bg-card hover:border-slate-300'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
            Faulty Equipment
          </span>
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300">
            <Wrench className="h-3.5 w-3.5" />
          </div>
        </div>
        <div className="mt-2 flex items-baseline gap-1.5">
          <span className="text-xl font-bold tracking-tight text-indigo-700 dark:text-indigo-400">
            {kpis.faultyCount ?? kpis.faultyUnitsCount ?? 0}
          </span>
          <span className="text-[11px] text-indigo-600 dark:text-indigo-500">units</span>
        </div>
        <p className="mt-1 flex items-center gap-1 text-[11px] text-indigo-700/80 dark:text-indigo-400/80 font-medium">
          View maintenance <ArrowUpRight className="h-3 w-3 inline" />
        </p>
      </div>
    </div>
  );
}
