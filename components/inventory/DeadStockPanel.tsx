'use client';

import React from 'react';
import {
  Archive,
  AlertOctagon,
  Sparkles,
  ShieldCheck,
  RotateCcw,
  ExternalLink,
  ChevronRight,
  TrendingDown,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useInventoryStore } from '@/store/useInventoryStore';
import { getDeadStockItems } from '@/lib/analytics';
import { formatINR, formatDate, getDaysAgo } from '@/lib/format';
import { toast } from 'sonner';

interface DeadStockPanelProps {
  onSelectItem: (code: string) => void;
}

export function DeadStockPanel({ onSelectItem }: DeadStockPanelProps) {
  const items = useInventoryStore((state) => state.items);
  const ledger = useInventoryStore((state) => state.ledger);
  const getItemDerived = useInventoryStore((state) => state.getItemDerived);
  const toggleKeepItem = useInventoryStore((state) => state.toggleKeepItem);

  const deadStockAnalysis = getDeadStockItems(items, ledger, 90);
  const totalLockedCapital = deadStockAnalysis.reduce((acc, curr) => acc + curr.lockedCapital, 0);

  const handleToggleKeep = (code: string, currentKeep: boolean) => {
    toggleKeepItem(code);
    if (!currentKeep) {
      toast.success(`Marked ${code} as specialised equipment. Excluded from dead stock alerts.`);
    } else {
      toast.info(`Removed keep flag for ${code}.`);
    }
  };

  return (
    <div className="space-y-4">
      {/* Overview Banner */}
      <div className="rounded-lg border border-rose-200 bg-rose-50/40 dark:border-rose-900/50 dark:bg-rose-950/20 p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-md bg-rose-100 text-rose-700 dark:bg-rose-900/60 dark:text-rose-300">
              <Archive className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-rose-950 dark:text-rose-200">
                Dead & Idle Inventory Monitor (&gt;90 Days Inactive)
              </h3>
              <p className="text-xs text-rose-800/80 dark:text-rose-300/80 mt-0.5">
                Items with zero student checkouts, consumption, or replenishment over the last 90 days.
              </p>
            </div>
          </div>
          <div className="text-left sm:text-right">
            <div className="text-xs uppercase font-medium tracking-wider text-rose-700 dark:text-rose-400">
              Total Capital Locked
            </div>
            <div className="text-xl font-black text-rose-900 dark:text-rose-100 font-mono">
              {formatINR(totalLockedCapital)}
            </div>
          </div>
        </div>
      </div>

      {/* Dead Stock Table */}
      <div className="rounded-md border border-border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Code & Name</TableHead>
              <TableHead>Category / Bin</TableHead>
              <TableHead className="text-right">Available Qty</TableHead>
              <TableHead className="text-right">Unit Cost</TableHead>
              <TableHead className="text-right">Locked Capital</TableHead>
              <TableHead className="text-center">Days Idle</TableHead>
              <TableHead>AI Suggestion</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {deadStockAnalysis.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-10 text-muted-foreground text-xs">
                  🎉 No dead stock detected! All makerspace items have active movements in the last 90 days.
                </TableCell>
              </TableRow>
            ) : (
              deadStockAnalysis.map((row) => {
                const item = row.item;
                const isSpecialised = item.keepSpecialised;

                return (
                  <TableRow
                    key={item.code}
                    className={isSpecialised ? 'opacity-60 bg-muted/20' : undefined}
                  >
                    <TableCell>
                      <button
                        onClick={() => onSelectItem(item.code)}
                        className="text-left hover:underline group"
                      >
                        <div className="font-mono font-bold text-xs text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                          {item.code}
                          <ChevronRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                        <div className="text-xs font-medium text-slate-700 dark:text-slate-300 max-w-xs truncate">
                          {item.name}
                        </div>
                      </button>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[10px] py-0 font-mono">
                        {item.category}
                      </Badge>
                      <div className="text-[11px] text-muted-foreground mt-0.5">
                        Zone {item.zone} · {item.bin}
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-mono font-semibold">
                      {row.stock.available} {item.unit}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs">
                      {formatINR(item.unitCost)}
                    </TableCell>
                    <TableCell className="text-right font-mono font-bold text-rose-600 dark:text-rose-400">
                      {formatINR(row.lockedCapital)}
                    </TableCell>
                    <TableCell className="text-center">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono font-medium bg-rose-100 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300">
                        {row.daysIdle} days
                      </span>
                    </TableCell>
                    <TableCell>
                      {isSpecialised ? (
                        <div className="flex items-center gap-1 text-[11px] text-slate-600 dark:text-slate-400">
                          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                          <span>Specialised Lab Asset (Preserved)</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300">
                          <Sparkles className="h-3.5 w-3.5 text-brand-600 shrink-0" />
                          <span className="text-[11px]">{row.suggestedAction}</span>
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant={isSpecialised ? 'outline' : 'secondary'}
                        size="sm"
                        onClick={() => handleToggleKeep(item.code, !!isSpecialised)}
                        className="h-7 text-xs"
                      >
                        {isSpecialised ? 'Unflag Keep' : 'Keep (Specialised)'}
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
