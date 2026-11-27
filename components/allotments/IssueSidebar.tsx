'use client';

import React, { useState } from 'react';
import {
  Send,
  User,
  Search,
  Calendar,
  AlertTriangle,
  FolderGit2,
  Package,
  Check,
  ChevronDown,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useInventoryStore } from '@/store/useInventoryStore';
import { Student, Item } from '@/types';
import { toast } from 'sonner';

interface IssueSidebarProps {
  preselectedItemCode?: string;
}

export function IssueSidebar({ preselectedItemCode }: IssueSidebarProps) {
  const students = useInventoryStore((state) => state.students);
  const items = useInventoryStore((state) => state.items);
  const getItemDerived = useInventoryStore((state) => state.getItemDerived);
  const issueStock = useInventoryStore((state) => state.issueStock);

  // Form states
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [selectedItemCode, setSelectedItemCode] = useState<string>(preselectedItemCode || '');
  const [qty, setQty] = useState<number>(1);
  const [projectName, setProjectName] = useState<string>('');
  const [dueDaysOption, setDueDaysOption] = useState<number>(7);
  const [customDueDate, setCustomDueDate] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Filter items to returnable components only
  const returnableItems = items.filter((i) => i.kind === 'component');

  // Selected item stock
  const selectedItem = items.find((i) => i.code === selectedItemCode);
  const selectedDerived = selectedItem ? getItemDerived(selectedItem.code) : null;
  const availableStock = selectedDerived?.available ?? 0;

  // Selected student info
  const selectedStudent = students.find((s) => s.id === selectedStudentId);

  React.useEffect(() => {
    if (preselectedItemCode) {
      setSelectedItemCode(preselectedItemCode);
    }
  }, [preselectedItemCode]);

  const calculateDueDate = () => {
    if (customDueDate) return customDueDate;
    const d = new Date();
    d.setDate(d.getDate() + dueDaysOption);
    return d.toISOString().split('T')[0];
  };

  const handleIssue = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedStudentId) {
      toast.error('Please select a student');
      return;
    }
    if (!selectedItemCode) {
      toast.error('Please select a component to issue');
      return;
    }
    if (qty <= 0) {
      toast.error('Quantity must be greater than 0');
      return;
    }
    if (qty > availableStock) {
      toast.error(`Cannot issue ${qty}. Only ${availableStock} available in bin.`);
      return;
    }
    if (!projectName.trim()) {
      toast.error('Please specify the student project / coursework title');
      return;
    }

    setIsSubmitting(true);
    try {
      const dueDate = calculateDueDate();
      const res = issueStock({
        studentId: selectedStudentId,
        itemCode: selectedItemCode,
        qty,
        projectName,
        dueDate,
        issuedBy: 'Lab Manager',
        notes,
      });

      if (res.success) {
        toast.success(
          `Issued ${qty}x ${selectedItemCode} to ${selectedStudent?.name}. Due on ${dueDate}.`
        );
        // Reset form partially
        setQty(1);
        setNotes('');
      } else {
        toast.error(res.error || 'Failed to issue component');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full lg:w-[340px] shrink-0 rounded-xl border border-border bg-card p-4 shadow-xs space-y-4">
      <div className="border-b pb-3">
        <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
          <Send className="h-4 w-4 text-brand-600" /> Issue Component
        </h3>
        <p className="text-[11px] text-muted-foreground mt-0.5">
          Fast checkout to student with automatic return tracking and due dates.
        </p>
      </div>

      <form onSubmit={handleIssue} className="space-y-3.5">
        {/* 1. Student Picker */}
        <div>
          <Label className="text-xs">Student Name / Roll Number</Label>
          <Select value={selectedStudentId} onValueChange={setSelectedStudentId}>
            <SelectTrigger className="mt-1 text-xs">
              <SelectValue placeholder="Choose student..." />
            </SelectTrigger>
            <SelectContent>
              {students.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium">{s.name}</span>
                    <span className="font-mono text-[11px] text-muted-foreground">({s.rollNo})</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {selectedStudent && (
            <div className="mt-1.5 p-2 rounded bg-muted/40 text-[11px] space-y-0.5 border border-border/50">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Program / Batch:</span>
                <span className="font-medium text-foreground">{selectedStudent.program} {selectedStudent.batch}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Active Loans:</span>
                <span className="font-bold text-amber-600">
                  {selectedStudent.activeAllotmentsCount} items
                </span>
              </div>
            </div>
          )}
        </div>

        {/* 2. Component Picker */}
        <div>
          <Label className="text-xs">Component / Tool</Label>
          <Select value={selectedItemCode} onValueChange={setSelectedItemCode}>
            <SelectTrigger className="mt-1 text-xs">
              <SelectValue placeholder="Choose returnable component..." />
            </SelectTrigger>
            <SelectContent>
              {returnableItems.map((item) => {
                const der = getItemDerived(item.code);
                const avail = der?.available ?? 0;
                return (
                  <SelectItem key={item.code} value={item.code} disabled={avail === 0}>
                    <div className="flex items-center justify-between gap-3 w-full">
                      <span className="font-mono font-bold">{item.code}</span>
                      <span className="truncate max-w-[140px] text-[11px]">{item.name}</span>
                      <span
                        className={`text-[10px] font-mono px-1 rounded ml-auto ${
                          avail > 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {avail} avail
                      </span>
                    </div>
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>

          {selectedItem && (
            <div className="mt-1.5 flex items-center justify-between text-[11px] p-2 rounded bg-muted/40 border border-border/50">
              <span className="text-muted-foreground">
                Zone {selectedItem.zone} · {selectedItem.bin}
              </span>
              <span
                className={`font-mono font-bold ${
                  availableStock > 0 ? 'text-emerald-600' : 'text-rose-600'
                }`}
              >
                {availableStock} {selectedItem.unit} in stock
              </span>
            </div>
          )}
        </div>

        {/* 3. Quantity */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <Label className="text-xs">Quantity to Issue</Label>
            {availableStock > 0 && (
              <span className="text-[10px] text-muted-foreground">Max: {availableStock}</span>
            )}
          </div>
          <Input
            type="number"
            min="1"
            max={Math.max(1, availableStock)}
            value={qty}
            onChange={(e) => setQty(parseInt(e.target.value) || 1)}
            disabled={availableStock === 0}
            className="text-xs font-mono font-bold"
            required
          />
        </div>

        {/* 4. Project Name */}
        <div>
          <Label className="text-xs">Project / Coursework Title</Label>
          <Input
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            placeholder="e.g. Capstone IoT Rover"
            className="mt-1 text-xs"
            required
          />
          {/* Quick chips */}
          <div className="mt-1.5 flex flex-wrap gap-1">
            {['Capstone Rover', 'Drone Lab', 'Smart Agritech', 'Workshop'].map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setProjectName(tag)}
                className="text-[10px] px-1.5 py-0.5 rounded bg-muted hover:bg-slate-200 dark:hover:bg-slate-800 text-muted-foreground"
              >
                + {tag}
              </button>
            ))}
          </div>
        </div>

        {/* 5. Return Due Date */}
        <div>
          <Label className="text-xs">Return Due Date</Label>
          <div className="grid grid-cols-3 gap-1 mt-1 text-[11px]">
            <button
              type="button"
              onClick={() => {
                setDueDaysOption(7);
                setCustomDueDate('');
              }}
              className={`py-1 rounded border text-center font-medium transition-all ${
                dueDaysOption === 7 && !customDueDate
                  ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-950/50 dark:text-brand-300 font-bold'
                  : 'border-border bg-card text-muted-foreground hover:border-slate-300'
              }`}
            >
              7 Days
            </button>
            <button
              type="button"
              onClick={() => {
                setDueDaysOption(14);
                setCustomDueDate('');
              }}
              className={`py-1 rounded border text-center font-medium transition-all ${
                dueDaysOption === 14 && !customDueDate
                  ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-950/50 dark:text-brand-300 font-bold'
                  : 'border-border bg-card text-muted-foreground hover:border-slate-300'
              }`}
            >
              14 Days
            </button>
            <button
              type="button"
              onClick={() => {
                const nextMonth = new Date();
                nextMonth.setDate(nextMonth.getDate() + 30);
                setCustomDueDate(nextMonth.toISOString().split('T')[0]);
              }}
              className={`py-1 rounded border text-center font-medium transition-all ${
                customDueDate
                  ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-950/50 dark:text-brand-300 font-bold'
                  : 'border-border bg-card text-muted-foreground hover:border-slate-300'
              }`}
            >
              Custom
            </button>
          </div>

          {customDueDate && (
            <Input
              type="date"
              value={customDueDate}
              onChange={(e) => setCustomDueDate(e.target.value)}
              className="mt-1.5 text-xs"
            />
          )}

          <p className="text-[10px] text-muted-foreground mt-1">
            Calculated due date: <span className="font-semibold text-foreground">{calculateDueDate()}</span>
          </p>
        </div>

        {/* 6. Remarks */}
        <div>
          <Label className="text-xs">Optional Checkout Notes</Label>
          <Input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. Include USB cable and breadboard"
            className="mt-1 text-xs"
          />
        </div>

        <Button
          type="submit"
          variant="brand"
          className="w-full text-xs shadow-xs"
          disabled={isSubmitting || availableStock === 0}
        >
          <Send className="mr-1.5 h-3.5 w-3.5" /> Issue Component
        </Button>
      </form>
    </div>
  );
}
