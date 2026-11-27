'use client';

import React, { useState } from 'react';
import {
  Download,
  Search,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Clock,
  Filter,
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
import { Allotment } from '@/types';
import { formatDate, formatDateTime } from '@/lib/format';
import { downloadCSV, exportAllotmentsToCSV } from '@/lib/csv';
import { toast } from 'sonner';

interface AllotmentHistoryTableProps {
  allotments: Allotment[];
}

export function AllotmentHistoryTable({ allotments }: AllotmentHistoryTableProps) {
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const filteredAllotments = allotments
    .filter((a) => {
      if (statusFilter !== 'ALL' && a.status !== statusFilter) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        a.id.toLowerCase().includes(q) ||
        a.studentName.toLowerCase().includes(q) ||
        a.studentRollNo.toLowerCase().includes(q) ||
        a.itemCode.toLowerCase().includes(q) ||
        a.itemName.toLowerCase().includes(q) ||
        a.projectName.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime());

  const handleExportCSV = () => {
    const csv = exportAllotmentsToCSV(allotments);
    downloadCSV(`mu-allotments-ledger-${new Date().toISOString().split('T')[0]}`, csv);
    toast.success(`Exported ${allotments.length} allotment records to CSV.`);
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
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search history by student, roll, SKU, project..."
              className="pl-8 text-xs bg-background h-8"
            />
          </div>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-36 h-8 text-xs bg-background">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Status</SelectItem>
              <SelectItem value="ACTIVE">Active</SelectItem>
              <SelectItem value="RETURNED">Fully Returned</SelectItem>
              <SelectItem value="PARTIALLY_RETURNED">Partial Return</SelectItem>
              <SelectItem value="OVERDUE">Overdue</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button
          onClick={handleExportCSV}
          variant="outline"
          size="sm"
          className="h-8 text-xs"
        >
          <Download className="mr-1.5 h-3.5 w-3.5" /> Export Allotment Log CSV
        </Button>
      </div>

      {/* Table */}
      <div className="rounded-lg border border-border bg-card shadow-xs overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Allotment ID</TableHead>
              <TableHead>Student</TableHead>
              <TableHead>Item Code & Name</TableHead>
              <TableHead>Project</TableHead>
              <TableHead className="text-right">Issued</TableHead>
              <TableHead className="text-right">Returned</TableHead>
              <TableHead>Dates</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredAllotments.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="h-28 text-center text-xs text-muted-foreground">
                  No allotment history matches criteria.
                </TableCell>
              </TableRow>
            ) : (
              filteredAllotments.map((a) => (
                <TableRow key={a.id} className="text-xs hover:bg-muted/40">
                  <TableCell className="font-mono text-xs font-bold text-slate-700 dark:text-slate-300">
                    {a.id}
                  </TableCell>
                  <TableCell>
                    <div className="font-semibold text-foreground">{a.studentName}</div>
                    <div className="font-mono text-[11px] text-muted-foreground">{a.studentRollNo}</div>
                  </TableCell>
                  <TableCell>
                    <div className="font-mono font-bold text-brand-600">{a.itemCode}</div>
                    <div className="text-muted-foreground truncate max-w-xs">{a.itemName}</div>
                  </TableCell>
                  <TableCell className="text-slate-700 dark:text-slate-300">
                    {a.projectName}
                  </TableCell>
                  <TableCell className="text-right font-mono font-medium">
                    {a.qtyIssued}
                  </TableCell>
                  <TableCell className="text-right font-mono font-bold">
                    {a.qtyReturned}
                  </TableCell>
                  <TableCell className="text-[11px] text-muted-foreground">
                    <div>Issued: {formatDate(a.issueDate)}</div>
                    <div>Due: {formatDate(a.dueDate)}</div>
                  </TableCell>
                  <TableCell>
                    {a.status === 'RETURNED' && (
                      <Badge variant="outline" className="text-[10px] py-0 bg-emerald-50 text-emerald-700 border-emerald-300">
                        <CheckCircle2 className="mr-1 h-3 w-3" /> Returned
                      </Badge>
                    )}
                    {a.status === 'ACTIVE' && (
                      <Badge variant="outline" className="text-[10px] py-0 bg-blue-50 text-blue-700 border-blue-300">
                        Active
                      </Badge>
                    )}
                    {a.status === 'PARTIALLY_RETURNED' && (
                      <Badge variant="outline" className="text-[10px] py-0 bg-amber-50 text-amber-700 border-amber-300">
                        Partial
                      </Badge>
                    )}
                    {a.status === 'OVERDUE' && (
                      <Badge variant="destructive" className="text-[10px] py-0">
                        Overdue
                      </Badge>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
