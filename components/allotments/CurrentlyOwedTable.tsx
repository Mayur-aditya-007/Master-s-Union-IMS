'use client';

import React, { useState } from 'react';
import {
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Clock,
  User,
  Search,
  Users,
  Check,
  ChevronDown,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Allotment } from '@/types';
import { formatDate, formatRelativeTime } from '@/lib/format';

interface CurrentlyOwedTableProps {
  allotments: Allotment[];
  onOpenReturn: (allotment: Allotment) => void;
  onQuickReturnAll?: (allotment: Allotment) => void;
}

export function CurrentlyOwedTable({
  allotments,
  onOpenReturn,
}: CurrentlyOwedTableProps) {
  const [search, setSearch] = useState<string>('');
  const [groupByStudent, setGroupByStudent] = useState<boolean>(false);

  // Filter only active / overdue loans
  const activeAllotments = allotments.filter(
    (a) => a.status === 'ACTIVE' || a.status === 'OVERDUE'
  );

  const filteredAllotments = activeAllotments.filter((a) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      a.studentName.toLowerCase().includes(q) ||
      a.studentRollNo.toLowerCase().includes(q) ||
      a.itemCode.toLowerCase().includes(q) ||
      a.itemName.toLowerCase().includes(q) ||
      a.projectName.toLowerCase().includes(q)
    );
  });

  const now = new Date();

  // Grouping logic if toggled
  const studentGroups = React.useMemo(() => {
    if (!groupByStudent) return [];
    const map = new Map<string, Allotment[]>();
    for (const a of filteredAllotments) {
      const key = `${a.studentName} (${a.studentRollNo})`;
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(a);
    }
    return Array.from(map.entries());
  }, [groupByStudent, filteredAllotments]);

  return (
    <div className="space-y-3">
      {/* Top search & Group toggle */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student, item code, project..."
            className="pl-8 text-xs bg-background h-8"
          />
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant={groupByStudent ? 'secondary' : 'outline'}
            size="sm"
            onClick={() => setGroupByStudent(!groupByStudent)}
            className="h-8 text-xs gap-1.5"
          >
            <Users className="h-3.5 w-3.5" />
            {groupByStudent ? 'Ungroup' : 'Group by Student'}
          </Button>

          <span className="text-xs text-muted-foreground font-medium">
            <span className="font-bold text-foreground">{filteredAllotments.length}</span> active loans
          </span>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-lg border border-border bg-card shadow-xs overflow-hidden">
        {groupByStudent ? (
          <div className="divide-y divide-border">
            {studentGroups.length === 0 ? (
              <div className="p-8 text-center text-xs text-muted-foreground">
                No active loans found matching search.
              </div>
            ) : (
              studentGroups.map(([studentHeader, groupItems]) => (
                <div key={studentHeader} className="p-3 space-y-2">
                  <div className="flex items-center justify-between bg-muted/40 px-3 py-1.5 rounded-md">
                    <span className="text-xs font-bold text-foreground flex items-center gap-1.5">
                      <User className="h-3.5 w-3.5 text-brand-600" /> {studentHeader}
                    </span>
                    <span className="text-[11px] font-semibold text-muted-foreground">
                      {groupItems.reduce((acc, curr) => acc + (curr.qtyIssued - curr.qtyReturned), 0)} items pending
                    </span>
                  </div>

                  <Table>
                    <TableBody>
                      {groupItems.map((a) => {
                        const pending = a.qtyIssued - a.qtyReturned;
                        const isOverdue = new Date(a.dueDate) < now;
                        return (
                          <TableRow key={a.id} className="text-xs">
                            <TableCell className="font-mono font-bold text-brand-600 py-2">
                              {a.itemCode}
                            </TableCell>
                            <TableCell className="py-2 font-medium">{a.itemName}</TableCell>
                            <TableCell className="py-2 text-muted-foreground">{a.projectName}</TableCell>
                            <TableCell className="py-2 font-mono font-bold text-amber-600">
                              {pending} pending ({a.qtyIssued} issued)
                            </TableCell>
                            <TableCell className="py-2">
                              {isOverdue ? (
                                <Badge variant="destructive" className="text-[10px] py-0">
                                  Overdue ({formatDate(a.dueDate)})
                                </Badge>
                              ) : (
                                <span className="text-xs text-muted-foreground">
                                  Due {formatDate(a.dueDate)}
                                </span>
                              )}
                            </TableCell>
                            <TableCell className="py-2 text-right">
                              <Button
                                variant="brand"
                                size="sm"
                                className="h-7 text-xs"
                                onClick={() => onOpenReturn(a)}
                              >
                                <RotateCcw className="mr-1 h-3 w-3" /> Return
                              </Button>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              ))
            )}
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Item Code & Name</TableHead>
                <TableHead>Project</TableHead>
                <TableHead className="text-right">Issued</TableHead>
                <TableHead className="text-right">Pending Return</TableHead>
                <TableHead>Due Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAllotments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-32 text-center text-xs text-muted-foreground">
                    ✨ No pending allotments found! All borrowed makerspace components have been safely returned.
                  </TableCell>
                </TableRow>
              ) : (
                filteredAllotments.map((a) => {
                  const pending = a.qtyIssued - a.qtyReturned;
                  const isOverdue = new Date(a.dueDate) < now;
                  const daysDiff = Math.ceil(
                    (new Date(a.dueDate).getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
                  );

                  return (
                    <TableRow key={a.id} className="hover:bg-muted/40">
                      <TableCell>
                        <div className="font-semibold text-xs text-foreground">{a.studentName}</div>
                        <div className="font-mono text-[11px] text-muted-foreground">{a.studentRollNo}</div>
                      </TableCell>
                      <TableCell>
                        <div className="font-mono font-bold text-xs text-brand-600">{a.itemCode}</div>
                        <div className="text-xs text-muted-foreground truncate max-w-xs">{a.itemName}</div>
                      </TableCell>
                      <TableCell className="text-xs text-slate-700 dark:text-slate-300">
                        {a.projectName}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs">
                        {a.qtyIssued}
                      </TableCell>
                      <TableCell className="text-right font-mono font-bold text-xs text-amber-600 dark:text-amber-400">
                        {pending}
                      </TableCell>
                      <TableCell>
                        {isOverdue ? (
                          <div className="space-y-0.5">
                            <Badge variant="destructive" className="text-[10px] py-0">
                              Overdue by {Math.abs(daysDiff)}d
                            </Badge>
                            <div className="text-[10px] text-muted-foreground">
                              Due {formatDate(a.dueDate)}
                            </div>
                          </div>
                        ) : daysDiff <= 2 ? (
                          <div className="space-y-0.5">
                            <Badge variant="outline" className="text-[10px] py-0 bg-amber-50 text-amber-700 border-amber-300">
                              Due soon ({daysDiff}d)
                            </Badge>
                            <div className="text-[10px] text-muted-foreground">
                              Due {formatDate(a.dueDate)}
                            </div>
                          </div>
                        ) : (
                          <div className="text-xs text-muted-foreground">
                            {formatDate(a.dueDate)} ({daysDiff}d left)
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="brand"
                          size="sm"
                          className="h-7 text-xs"
                          onClick={() => onOpenReturn(a)}
                        >
                          <RotateCcw className="mr-1 h-3 w-3" /> Return
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}
