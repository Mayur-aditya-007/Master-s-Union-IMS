'use client';

import React from 'react';
import {
  Printer,
  Calendar,
  Layers,
  Send,
  RotateCcw,
  Flame,
  AlertTriangle,
  IndianRupee,
  CheckCircle2,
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
import { formatDate, formatDateTime, formatINR } from '@/lib/format';

export function DailyReport() {
  const ledger = useInventoryStore((state) => state.ledger);
  const items = useInventoryStore((state) => state.items);
  const settings = useInventoryStore((state) => state.settings);

  // Filter movements for the last 24 hours / today
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const todayEntries = ledger.filter(
    (l) => new Date(l.timestamp).getTime() >= todayStart.getTime()
  );

  const issues = todayEntries.filter((l) => l.type === 'ISSUE');
  const returns = todayEntries.filter((l) => l.type === 'RETURN');
  const consumptions = todayEntries.filter((l) => l.type === 'CONSUME');
  const damages = todayEntries.filter((l) => l.type === 'DAMAGE');
  const receipts = todayEntries.filter((l) => l.type === 'RECEIVE');

  // Value of consumables used today
  const itemMap = new Map(items.map((i) => [i.code, i]));
  const consumedValuation = consumptions.reduce((acc, curr) => {
    const itm = itemMap.get(curr.itemCode);
    const q = curr.qty || Math.abs(curr.qtyChanged || 0);
    return acc + q * (itm?.unitCost || 0);
  }, 0);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Action Header */}
      <div className="flex items-center justify-between pb-2 border-b">
        <div>
          <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
            <Calendar className="h-4 w-4 text-brand-600" />
            Shift Summary & Daily Audit Report
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Snapshot of all makerspace transactions and material outflows for{' '}
            <span className="font-semibold text-foreground">{formatDate(new Date().toISOString())}</span>.
          </p>
        </div>

        <Button onClick={handlePrint} variant="outline" size="sm" className="h-8 text-xs">
          <Printer className="mr-1.5 h-3.5 w-3.5" /> Print Shift Audit
        </Button>
      </div>

      {/* Printable Report Canvas */}
      <div className="printable-report rounded-xl border border-border bg-card p-6 shadow-xs space-y-6 text-foreground">
        {/* Report Top Header */}
        <div className="flex items-start justify-between border-b pb-4">
          <div>
            <h2 className="text-lg font-black tracking-tight text-brand-900 dark:text-brand-300">
              {settings.labName}
            </h2>
            <p className="text-xs text-muted-foreground">
              Daily Operational Audit & Stock Movement Log
            </p>
          </div>
          <div className="text-right text-xs">
            <div className="font-semibold">{formatDate(new Date().toISOString())}</div>
            <div className="text-muted-foreground font-mono text-[11px]">
              Generated {formatDateTime(new Date().toISOString())}
            </div>
          </div>
        </div>

        {/* 4 Summary Stat Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="p-3 rounded-lg border border-border bg-muted/30">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Items Issued Today
            </span>
            <div className="text-2xl font-black font-mono mt-1 text-amber-600">
              {issues.reduce((acc, curr) => acc + (curr.qty || Math.abs(curr.qtyChanged || 0)), 0)}
            </div>
            <span className="text-[10px] text-muted-foreground">{issues.length} checkout tickets</span>
          </div>

          <div className="p-3 rounded-lg border border-border bg-muted/30">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Items Returned
            </span>
            <div className="text-2xl font-black font-mono mt-1 text-emerald-600">
              {returns.reduce((acc, curr) => acc + (curr.qty || curr.qtyChanged || 0), 0)}
            </div>
            <span className="text-[10px] text-muted-foreground">{returns.length} return events</span>
          </div>

          <div className="p-3 rounded-lg border border-border bg-muted/30">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Consumables Expended
            </span>
            <div className="text-2xl font-black font-mono mt-1 text-purple-600">
              {consumptions.reduce((acc, curr) => acc + (curr.qty || Math.abs(curr.qtyChanged || 0)), 0)}
            </div>
            <span className="text-[10px] text-muted-foreground">
              Valuation: {formatINR(consumedValuation)}
            </span>
          </div>

          <div className="p-3 rounded-lg border border-border bg-muted/30">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Damaged / Scrapped
            </span>
            <div className="text-2xl font-black font-mono mt-1 text-rose-600">
              {damages.reduce((acc, curr) => acc + (curr.qty || Math.abs(curr.qtyChanged || 0)), 0)}
            </div>
            <span className="text-[10px] text-muted-foreground">{damages.length} maintenance tickets</span>
          </div>
        </div>

        {/* Today's Transactions Table */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Chronological Shift Log ({todayEntries.length} movements recorded)
          </h4>

          <div className="rounded-md border border-border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-xs">Time</TableHead>
                  <TableHead className="text-xs">Type</TableHead>
                  <TableHead className="text-xs">Item Code & Name</TableHead>
                  <TableHead className="text-xs text-right">Delta</TableHead>
                  <TableHead className="text-xs text-right">Balance</TableHead>
                  <TableHead className="text-xs">Actor / Student</TableHead>
                  <TableHead className="text-xs">Reference Notes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {todayEntries.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center text-xs text-muted-foreground">
                      No stock movements recorded yet for this shift.
                    </TableCell>
                  </TableRow>
                ) : (
                  todayEntries.map((tx) => (
                    <TableRow key={tx.id} className="text-xs">
                      <TableCell className="font-mono text-[11px] text-muted-foreground">
                        {new Date(tx.timestamp).toLocaleTimeString('en-IN', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-[10px] font-mono py-0">
                          {tx.type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className="font-mono font-bold mr-1.5">{tx.itemCode}</span>
                        <span className="text-muted-foreground truncate max-w-[160px]">
                          {tx.itemName}
                        </span>
                      </TableCell>
                      <TableCell
                        className={`text-right font-mono font-bold ${
                          (tx.effect?.available ?? tx.qtyChanged ?? 0) > 0 ? 'text-emerald-600' : 'text-rose-600'
                        }`}
                      >
                        {(tx.effect?.available ?? tx.qtyChanged ?? 0) > 0
                          ? `+${tx.effect?.available ?? tx.qtyChanged}`
                          : (tx.effect?.available ?? tx.qtyChanged ?? tx.qty)}
                      </TableCell>
                      <TableCell className="text-right font-mono font-bold">
                        {tx.balanceAfter ?? tx.qty}
                      </TableCell>
                      <TableCell>{tx.recipientName || tx.actor}</TableCell>
                      <TableCell className="text-muted-foreground max-w-xs truncate">
                        {tx.note || tx.refId || tx.referenceId || '—'}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Sign-off footer */}
        <div className="pt-6 border-t flex items-center justify-between text-xs text-muted-foreground">
          <div>
            <span>Verified Shift Lead: </span>
            <span className="font-semibold text-foreground">Lab Manager</span>
          </div>
          <div>
            <span>Audit Signature: ___________________________</span>
          </div>
        </div>
      </div>
    </div>
  );
}
