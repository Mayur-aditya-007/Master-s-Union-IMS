'use client';

import React from 'react';
import {
  Wrench,
  CheckCircle2,
  AlertTriangle,
  Trash2,
  Clock,
  User,
  Check,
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
import { formatDate, formatRelativeTime } from '@/lib/format';
import { toast } from 'sonner';

interface FaultyTableProps {
  onSelectItem?: (code: string) => void;
  onOpenRepair?: (code: string) => void;
}

export function FaultyTable({ onSelectItem, onOpenRepair }: FaultyTableProps) {
  const faulty = useInventoryStore((state) => state.faulty);
  const items = useInventoryStore((state) => state.items);
  const repairItem = useInventoryStore((state) => state.repairItem);
  const writeOff = useInventoryStore((state) => state.writeOff);

  const itemMap = React.useMemo(() => {
    return new Map(items.map((i) => [i.code, i]));
  }, [items]);

  const handleQuickRepair = (id: string, itemCode: string) => {
    const res = repairItem({
      faultyId: id,
      note: 'Verified and repaired by Lab Technician',
      actor: 'Lab Technician',
    });
    if (res.success) {
      toast.success(`Equipment ${itemCode} repaired and restored to active pool!`);
    } else {
      toast.error(res.error || 'Failed to repair');
    }
  };

  const handleQuickScrap = (id: string, itemCode: string, qty: number) => {
    if (confirm(`Confirm write-off of faulty unit ${itemCode}? This cannot be undone.`)) {
      const res = writeOff({
        itemCode,
        qty,
        reason: 'Beyond repair, scrapped from faulty register',
        faultyId: id,
        actor: 'Lab Manager',
      });
      if (res.success) {
        toast.success(`Unit ${itemCode} scrapped and written off.`);
      } else {
        toast.error(res.error || 'Failed to scrap');
      }
    }
  };

  return (
    <div className="space-y-4">
      {/* Banner */}
      <div className="rounded-lg border border-indigo-200 bg-indigo-50/40 dark:border-indigo-900/50 dark:bg-indigo-950/20 p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-md bg-indigo-100 text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-300">
              <Wrench className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-indigo-950 dark:text-indigo-200">
                Equipment Maintenance & Faulty Register
              </h3>
              <p className="text-xs text-indigo-800/80 dark:text-indigo-300/80 mt-0.5">
                Track broken, damaged, or malfunctioning tools and components undergoing diagnosis or repair.
              </p>
            </div>
          </div>
          <div className="text-xs font-mono font-bold text-indigo-900 dark:text-indigo-300 bg-indigo-100/70 dark:bg-indigo-900/50 px-3 py-1.5 rounded-md">
            {faulty.filter((f) => f.status === 'Awaiting repair' || f.status === 'Under maintenance' || f.status === 'AWAITING_REPAIR' || f.status === 'UNDER_MAINTENANCE').length} Pending Maintenance
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-md border border-border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Ticket ID</TableHead>
              <TableHead>Item / Equipment</TableHead>
              <TableHead>Reported Issue</TableHead>
              <TableHead>Reported By & Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {faulty.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-10 text-muted-foreground text-xs">
                  ✨ No faulty equipment registered. All tools and gear are operational.
                </TableCell>
              </TableRow>
            ) : (
              faulty.map((rec) => {
                const item = itemMap.get(rec.itemCode);
                const isPending =
                  rec.status === 'Awaiting repair' ||
                  rec.status === 'Under maintenance' ||
                  rec.status === 'AWAITING_REPAIR' ||
                  rec.status === 'UNDER_MAINTENANCE';

                return (
                  <TableRow key={rec.id} className={!isPending ? 'opacity-60 bg-muted/10' : undefined}>
                    <TableCell className="font-mono text-xs font-bold text-slate-700 dark:text-slate-300">
                      {rec.id}
                    </TableCell>
                    <TableCell>
                      <button
                        onClick={() => onSelectItem && onSelectItem(rec.itemCode)}
                        className="text-left hover:underline"
                      >
                        <div className="font-mono font-bold text-xs text-brand-600 dark:text-brand-400">
                          {rec.itemCode}
                        </div>
                        <div className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate max-w-xs">
                          {item?.name || rec.itemCode}
                        </div>
                      </button>
                    </TableCell>
                    <TableCell>
                      <div className="text-xs text-slate-900 dark:text-slate-100 font-medium">
                        {rec.reason}
                      </div>
                      {rec.repairNotes && (
                        <div className="text-[11px] text-muted-foreground italic mt-0.5">
                          Resolution: {rec.repairNotes}
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      <div className="flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300">
                        <User className="h-3 w-3" /> {rec.reportedBy}
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        {formatDate(rec.reportedDate || rec.date || new Date().toISOString())}
                      </div>
                    </TableCell>
                    <TableCell>
                      {(rec.status === 'Repaired' || rec.status === 'REPAIRED') && (
                        <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 text-[11px]">
                          <CheckCircle2 className="mr-1 h-3 w-3" /> Repaired
                        </Badge>
                      )}
                      {(rec.status === 'Awaiting repair' || rec.status === 'AWAITING_REPAIR') && (
                        <Badge variant="outline" className="bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 text-[11px]">
                          <Clock className="mr-1 h-3 w-3" /> Awaiting Repair
                        </Badge>
                      )}
                      {(rec.status === 'Under maintenance' || rec.status === 'UNDER_MAINTENANCE') && (
                        <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 text-[11px]">
                          <Wrench className="mr-1 h-3 w-3" /> In Workshop
                        </Badge>
                      )}
                      {(rec.status === 'Beyond repair' || rec.status === 'BEYOND_REPAIR') && (
                        <Badge variant="outline" className="bg-slate-100 text-slate-600 border-slate-300 dark:bg-slate-800 dark:text-slate-400 text-[11px]">
                          <Trash2 className="mr-1 h-3 w-3" /> Scrapped
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {isPending ? (
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 text-xs border-emerald-300 text-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
                            onClick={() => handleQuickRepair(rec.id, rec.itemCode)}
                          >
                            <Check className="mr-1 h-3 w-3" /> Repaired
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 text-xs text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                            onClick={() => handleQuickScrap(rec.id, rec.itemCode, 1)}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-muted-foreground font-mono">Resolved</span>
                      )}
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
