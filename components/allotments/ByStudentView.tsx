'use client';

import React, { useState } from 'react';
import {
  User,
  Search,
  Mail,
  GraduationCap,
  Package,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Student, Allotment } from '@/types';
import { formatDate } from '@/lib/format';

interface ByStudentViewProps {
  students: Student[];
  allotments: Allotment[];
  onOpenReturn: (allotment: Allotment) => void;
}

export function ByStudentView({
  students,
  allotments,
  onOpenReturn,
}: ByStudentViewProps) {
  const [search, setSearch] = useState<string>('');

  const filteredStudents = students.filter((s) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      s.name.toLowerCase().includes(q) ||
      s.rollNo.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      s.batch.toLowerCase().includes(q) ||
      s.program.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="relative max-w-sm">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search student by name, roll, cohort..."
          className="pl-8 text-xs bg-background h-8"
        />
      </div>

      {/* Student Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filteredStudents.map((student) => {
          const studentAllotments = allotments.filter(
            (a) =>
              a.studentId === student.id &&
              (a.status === 'ACTIVE' || a.status === 'OVERDUE')
          );
          const hasOverdue = studentAllotments.some((a) => new Date(a.dueDate) < new Date());
          const totalPendingUnits = studentAllotments.reduce(
            (acc, curr) => acc + (curr.qtyIssued - curr.qtyReturned),
            0
          );

          return (
            <div
              key={student.id}
              className={`rounded-xl border p-4 bg-card shadow-xs transition-all flex flex-col justify-between ${
                hasOverdue
                  ? 'border-rose-200 dark:border-rose-900/60'
                  : 'border-border hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div>
                {/* Header */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-50 text-brand-600 dark:bg-brand-950/50 dark:text-brand-400 font-bold text-xs">
                      {student.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-foreground">{student.name}</h4>
                      <p className="font-mono text-[11px] text-muted-foreground">{student.rollNo}</p>
                    </div>
                  </div>

                  {hasOverdue ? (
                    <Badge variant="destructive" className="text-[10px] py-0">
                      Overdue Loans
                    </Badge>
                  ) : totalPendingUnits > 0 ? (
                    <Badge variant="outline" className="text-[10px] py-0 bg-amber-50 text-amber-700 border-amber-300">
                      {totalPendingUnits} items held
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-[10px] py-0 text-emerald-700 border-emerald-300">
                      Clear
                    </Badge>
                  )}
                </div>

                {/* Sub details */}
                <div className="mt-3 text-[11px] text-muted-foreground space-y-1">
                  <div className="flex items-center gap-1.5">
                    <GraduationCap className="h-3 w-3 text-slate-400" />
                    <span>{student.program} · {student.batch}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Mail className="h-3 w-3 text-slate-400" />
                    <span className="truncate">{student.email}</span>
                  </div>
                </div>

                {/* Active Items List */}
                <div className="mt-3 pt-2.5 border-t border-border/60">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Current Active Borrowings ({studentAllotments.length})
                  </span>

                  {studentAllotments.length === 0 ? (
                    <p className="text-[11px] text-muted-foreground mt-1 italic">
                      No components currently checked out.
                    </p>
                  ) : (
                    <div className="mt-1.5 space-y-1.5">
                      {studentAllotments.map((a) => {
                        const pending = a.qtyIssued - a.qtyReturned;
                        const isOverdue = new Date(a.dueDate) < new Date();
                        return (
                          <div
                            key={a.id}
                            className="flex items-center justify-between p-1.5 rounded bg-muted/40 text-xs"
                          >
                            <div className="min-w-0 pr-2">
                              <span className="font-mono font-bold text-brand-600 block truncate">
                                {a.itemCode} ({pending}x)
                              </span>
                              <span className="text-[10px] text-muted-foreground block truncate">
                                {a.projectName}
                              </span>
                            </div>
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-6 text-[10px] px-2 shrink-0"
                              onClick={() => onOpenReturn(a)}
                            >
                              <RotateCcw className="h-2.5 w-2.5 mr-1" /> Return
                            </Button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom footer */}
              <div className="mt-4 pt-2 border-t border-border/50 text-[10px] text-muted-foreground flex justify-between">
                <span>Active Loans: {student.activeAllotmentsCount}</span>
                <span>Flagged Incidents: {student.flaggedIssuesCount}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
