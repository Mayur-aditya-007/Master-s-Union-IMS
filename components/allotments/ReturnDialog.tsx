'use client';

import React, { useState } from 'react';
import {
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  ShieldAlert,
  ArrowRight,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useInventoryStore } from '@/store/useInventoryStore';
import { Allotment, ReturnCondition } from '@/types';
import { toast } from 'sonner';

interface ReturnDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  allotment: Allotment | null;
}

export function ReturnDialog({
  open,
  onOpenChange,
  allotment,
}: ReturnDialogProps) {
  const returnStock = useInventoryStore((state) => state.returnStock);
  const items = useInventoryStore((state) => state.items);

  const [qty, setQty] = useState<number>(1);
  const [condition, setCondition] = useState<ReturnCondition>('Good');
  const [damageReason, setDamageReason] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const pendingQty = allotment ? allotment.qtyPending : 0;
  const item = allotment ? items.find((i) => i.code === allotment.itemCode) : null;

  React.useEffect(() => {
    if (allotment) {
      setQty(allotment.qtyPending);
      setCondition('Good');
      setDamageReason('');
      setNotes('');
    }
  }, [allotment, open]);

  if (!allotment) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (qty <= 0 || qty > pendingQty) {
      toast.error(`Return quantity must be between 1 and ${pendingQty}`);
      return;
    }
    if (condition === 'Damaged' && !damageReason.trim()) {
      toast.error('Please specify the damage reason or defect observed');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = returnStock({
        allotmentId: allotment.id,
        qty,
        condition,
        note: condition === 'Damaged' ? `${notes ? notes + ' - ' : ''}Defect: ${damageReason}`.trim() : notes,
        actor: allotment.studentName,
      });

      if (res.success) {
        if (condition === 'Good') {
          toast.success(
            `Returned ${qty} of ${allotment.itemCode} in good condition. Restored to available bin.`
          );
        } else if (condition === 'Damaged') {
          toast.warning(
            `Logged ${qty} of ${allotment.itemCode} as damaged. Sent to maintenance register.`
          );
        } else {
          toast.error(
            `Recorded ${qty} of ${allotment.itemCode} as lost. Written off with student penalty flag.`
          );
        }
        onOpenChange(false);
      } else {
        toast.error(res.error || 'Failed to process return');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <RotateCcw className="h-5 w-5 text-emerald-600" />
              Process Component Return
            </DialogTitle>
            <DialogDescription className="text-xs">
              Verify physical item condition before accepting back into the makerspace catalog.
            </DialogDescription>
          </DialogHeader>

          {/* Loan Summary */}
          <div className="my-3 rounded-lg border border-border bg-muted/40 p-3 space-y-1.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Student:</span>
              <span className="font-semibold text-foreground">
                {allotment.studentName} ({allotment.studentRollNo})
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Item:</span>
              <span className="font-mono font-bold text-brand-600">
                {allotment.itemCode} - {allotment.itemName}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Project:</span>
              <span className="font-medium text-foreground">{allotment.projectName}</span>
            </div>
            <div className="flex items-center justify-between pt-1 border-t border-border/60">
              <span className="text-muted-foreground">Pending Return:</span>
              <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
                {pendingQty} {item?.unit || 'units'}
              </span>
            </div>
          </div>

          <div className="space-y-4">
            {/* Quantity to Return */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <Label className="text-xs">Quantity Returning</Label>
                <button
                  type="button"
                  onClick={() => setQty(pendingQty)}
                  className="text-[11px] text-brand-600 hover:underline font-semibold"
                >
                  Return All ({pendingQty})
                </button>
              </div>
              <Input
                type="number"
                min="1"
                max={pendingQty}
                value={qty}
                onChange={(e) => setQty(parseInt(e.target.value) || 0)}
                required
              />
            </div>

            {/* Return Condition Grading */}
            <div>
              <Label className="text-xs mb-1.5 block">Physical Item Condition Grading</Label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setCondition('Good')}
                  className={`p-2.5 rounded-lg border text-left transition-all ${
                    condition === 'Good'
                      ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 shadow-xs'
                      : 'border-border bg-card text-muted-foreground hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-bold text-xs">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    Good
                  </div>
                  <p className="text-[10px] mt-0.5 leading-tight opacity-80">
                    Restores available count to bin
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setCondition('Damaged')}
                  className={`p-2.5 rounded-lg border text-left transition-all ${
                    condition === 'Damaged'
                      ? 'border-rose-500 bg-rose-50/50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200 shadow-xs'
                      : 'border-border bg-card text-muted-foreground hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-bold text-xs">
                    <AlertTriangle className="h-3.5 w-3.5 text-rose-600" />
                    Damaged
                  </div>
                  <p className="text-[10px] mt-0.5 leading-tight opacity-80">
                    Moves to maintenance register
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setCondition('Lost')}
                  className={`p-2.5 rounded-lg border text-left transition-all ${
                    condition === 'Lost'
                      ? 'border-amber-500 bg-amber-50/50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 shadow-xs'
                      : 'border-border bg-card text-muted-foreground hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-bold text-xs">
                    <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />
                    Lost
                  </div>
                  <p className="text-[10px] mt-0.5 leading-tight opacity-80">
                    Writes off unit &amp; flags student
                  </p>
                </button>
              </div>
            </div>

            {/* Damage description if damaged */}
            {condition === 'Damaged' && (
              <div>
                <Label className="text-xs text-rose-700 dark:text-rose-400">
                  Damage Symptoms / Inspection Notes (Mandatory)
                </Label>
                <Input
                  value={damageReason}
                  onChange={(e) => setDamageReason(e.target.value)}
                  placeholder="e.g. Broken antenna connector, reverse polarity heat mark"
                  className="mt-1 text-xs border-rose-300"
                  required
                />
              </div>
            )}

            {/* General notes */}
            {condition === 'Good' && (
              <div>
                <Label className="text-xs">Optional Return Remarks</Label>
                <Input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Clean return, accessories verified"
                  className="mt-1 text-xs"
                />
              </div>
            )}
          </div>

          <DialogFooter className="mt-5 border-t pt-3">
            <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant={condition === 'Damaged' ? 'destructive' : condition === 'Lost' ? 'destructive' : 'brand'}
              size="sm"
              disabled={isSubmitting}
            >
              Confirm Return ({qty})
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
