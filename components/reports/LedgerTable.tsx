'use client';

import React, { useState } from 'react';
import {
  Download,
  Search,
  History,
  Filter,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useInventoryStore } from '@/store/useInventoryStore';
import { formatDateTime } from '@/lib/format';
import { downloadCSV, exportLedgerToCSV } from '@/lib/csv';
import { TxType } from '@/types';
import { toast } from 'sonner';

export function LedgerTable() {
  const ledger = useInventoryStore((state) => state.ledger);

  const [search, setSearch] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [page, setPage] = useState<number>(0);
  const pageSize = 20;

  const filteredEntries = ledger
    .filter((tx) => {
      if (typeFilter !== 'ALL' && tx.type !== typeFilter) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        tx.id.toLowerCase().includes(q) ||
        tx.itemCode.toLowerCase().includes(q) ||
        (tx.itemName && tx.itemName.toLowerCase().includes(q)) ||
        tx.actor.toLowerCase().includes(q) ||
        (tx.note && tx.note.toLowerCase().includes(q)) ||
        (tx.refId && tx.refId.toLowerCase().includes(q)) ||
        (tx.referenceId && tx.referenceId.toLowerCase().includes(q)) ||
        (tx.recipientName && tx.recipientName.toLowerCase().includes(q))
      );
    })
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const totalPages = Math.ceil(filteredEntries.length / pageSize) || 1;
  const pagedEntries = filteredEntries.slice(page * pageSize, (page + 1) * pageSize);

  const handleExportCSV = () => {
    const csv = exportLedgerToCSV(ledger);
    downloadCSV(`mu-makers-lab-master-ledger-${new Date().toISOString().split('T')[0]}`, csv);
    toast.success(`Exported complete ledger (${ledger.length} entries) to CSV.`);
  };

  return (
    <div className="space-y-3">
      {/* Search, Filter, and Export */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-1 max-w-md">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(0);
              }}
              placeholder="Search ledger by SKU, actor, note, ID..."
              className="pl-8 text-xs bg-background h-8"
            />
          </div>

          <Select
            value={typeFilter}
            onValueChange={(val) => {
              setTypeFilter(val);
              setPage(0);
            }}
          >
            <SelectTrigger className="w-36 h-8 text-xs bg-background">
              <SelectValue placeholder="All Movements" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Movements</SelectItem>
              <SelectItem value="RECEIVE">RECEIVE (Receipts)</SelectItem>
              <SelectItem value="ISSUE">ISSUE (Loans)</SelectItem>
              <SelectItem value="RETURN">RETURN (Returns)</SelectItem>
              <SelectItem value="CONSUME">CONSUME (Usage)</SelectItem>
              <SelectItem value="DAMAGE">DAMAGE (Faults)</SelectItem>
              <SelectItem value="REPAIR">REPAIR (Maintenance)</SelectItem>
              <SelectItem value="WRITE_OFF">WRITE_OFF (Scrapped)</SelectItem>
              <SelectItem value="ADJUST">ADJUST (Audit Count)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button onClick={handleExportCSV} variant="outline" size="sm" className="h-8 text-xs">
          <Download className="mr-1.5 h-3.5 w-3.5" /> Export Master Ledger CSV
        </Button>
      </div>

      {/* Ledger Table */}
      <div className="rounded-lg border border-border bg-card shadow-xs overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Ledger ID</TableHead>
              <TableHead>Timestamp</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>SKU & Name</TableHead>
              <TableHead className="text-right">Qty Delta</TableHead>
              <TableHead className="text-right">Balance After</TableHead>
              <TableHead>Actor</TableHead>
              <TableHead>Notes & References</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pagedEntries.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="h-28 text-center text-xs text-muted-foreground">
                  No ledger transactions match criteria.
                </TableCell>
              </TableRow>
            ) : (
              pagedEntries.map((tx) => (
                <TableRow key={tx.id} className="text-xs hover:bg-muted/40 font-mono">
                  <TableCell className="text-muted-foreground text-[11px]">{tx.id}</TableCell>
                  <TableCell className="text-muted-foreground whitespace-nowrap text-[11px]">
                    {formatDateTime(tx.timestamp)}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={`text-[10px] py-0 font-mono ${
                        tx.type === 'RECEIVE'
                          ? 'border-emerald-300 text-emerald-700 bg-emerald-50'
                          : tx.type === 'ISSUE'
                          ? 'border-amber-300 text-amber-700 bg-amber-50'
                          : tx.type === 'RETURN'
                          ? 'border-blue-300 text-blue-700 bg-blue-50'
                          : tx.type === 'CONSUME'
                          ? 'border-purple-300 text-purple-700 bg-purple-50'
                          : tx.type === 'DAMAGE'
                          ? 'border-rose-300 text-rose-700 bg-rose-50'
                          : tx.type === 'REPAIR'
                          ? 'border-indigo-300 text-indigo-700 bg-indigo-50'
                          : 'border-slate-300 text-slate-700 bg-slate-50'
                      }`}
                    >
                      {tx.type}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-sans">
                    <span className="font-mono font-bold text-brand-600 mr-1.5">{tx.itemCode}</span>
                    <span className="text-muted-foreground truncate max-w-xs">{tx.itemName}</span>
                  </TableCell>
                  <TableCell
                    className={`text-right font-bold ${
                      (tx.effect?.available ?? tx.qtyChanged ?? 0) > 0
                        ? 'text-emerald-600'
                        : 'text-rose-600'
                    }`}
                  >
                    {(tx.effect?.available ?? tx.qtyChanged ?? 0) > 0
                      ? `+${tx.effect?.available ?? tx.qtyChanged}`
                      : (tx.effect?.available ?? tx.qtyChanged ?? tx.qty)}
                  </TableCell>
                  <TableCell className="text-right font-bold text-foreground">
                    {tx.balanceAfter ?? tx.qty}
                  </TableCell>
                  <TableCell className="font-sans font-medium text-foreground">
                    {tx.actor}
                  </TableCell>
                  <TableCell className="font-sans text-muted-foreground max-w-xs truncate">
                    {tx.note || tx.refId || tx.recipientName || tx.referenceId || 'Standard movement'}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
        <span>
          Showing {pagedEntries.length} of {filteredEntries.length} transactions
        </span>

        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="h-7 px-2 text-xs"
          >
            <ChevronLeft className="h-3.5 w-3.5 mr-0.5" /> Prev
          </Button>
          <span className="px-2 font-mono">
            Page {page + 1} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page >= totalPages - 1}
            className="h-7 px-2 text-xs"
          >
            Next <ChevronRight className="h-3.5 w-3.5 ml-0.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
