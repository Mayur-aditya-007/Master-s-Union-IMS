'use client';

import React, { useState } from 'react';
import {
  PackagePlus,
  ArrowDownLeft,
  Wrench,
  Trash2,
  Sliders,
  AlertTriangle,
  FileCheck,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useInventoryStore } from '@/store/useInventoryStore';
import { Item, FaultyRecord } from '@/types';
import { toast } from 'sonner';

type AdjustActionType = 'RECEIVE' | 'DAMAGE' | 'REPAIR' | 'WRITE_OFF' | 'CYCLE_ADJUST';

interface StockAdjustDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: Item | null;
  defaultAction?: AdjustActionType;
}

export function StockAdjustDialog({
  open,
  onOpenChange,
  item,
  defaultAction = 'RECEIVE',
}: StockAdjustDialogProps) {
  const [actionType, setActionType] = useState<AdjustActionType>(defaultAction);
  const [qty, setQty] = useState<number>(1);
  const [unitCost, setUnitCost] = useState<number>(item?.unitCost || 0);
  const [supplier, setSupplier] = useState<string>(item?.supplier || '');
  const [reason, setReason] = useState<string>('');
  const [reportedBy, setReportedBy] = useState<string>('Lab Staff');
  const [selectedFaultyId, setSelectedFaultyId] = useState<string>('');
  const [actualPhysicalCount, setActualPhysicalCount] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const getItemDerived = useInventoryStore((state) => state.getItemDerived);
  const faultyList = useInventoryStore((state) => state.faulty);
  const receiveStock = useInventoryStore((state) => state.receiveStock);
  const markDamaged = useInventoryStore((state) => state.markDamaged);
  const repairItem = useInventoryStore((state) => state.repairItem);
  const writeOff = useInventoryStore((state) => state.writeOff);
  const adjustStock = useInventoryStore((state) => state.adjustStock);

  // Sync state when dialog opens or item changes
  React.useEffect(() => {
    if (item) {
      const derived = getItemDerived(item.code);
      setUnitCost(item.unitCost);
      setSupplier(item.supplier || '');
      setQty(1);
      setReason('');
      setActualPhysicalCount(derived?.available ?? 0);
    }
  }, [item, getItemDerived, open]);

  React.useEffect(() => {
    setActionType(defaultAction);
  }, [defaultAction]);

  if (!item) return null;

  const derived = getItemDerived(item.code);
  const currentAvailable = derived?.available ?? 0;
  const currentTotal = derived?.total ?? 0;
  const currentDamaged = derived?.damaged ?? 0;

  // Find faulty records for this item
  const itemFaultyRecords = faultyList.filter(
    (f) =>
      f.itemCode === item.code &&
      (f.status === 'Awaiting repair' ||
        f.status === 'Under maintenance' ||
        f.status === 'AWAITING_REPAIR' ||
        f.status === 'UNDER_MAINTENANCE')
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (actionType === 'RECEIVE') {
        if (qty <= 0) {
          toast.error('Quantity must be greater than 0');
          return;
        }
        const res = receiveStock({
          itemCode: item.code,
          qty,
          unitCost,
          supplier: supplier || item.supplier,
          note: reason || 'Goods receipt restock',
          actor: 'Lab Manager',
        });
        if (res.success) {
          toast.success(`Successfully received ${qty} ${item.unit} of ${item.code}`);
          onOpenChange(false);
        } else {
          toast.error(res.error || 'Failed to receive stock');
        }
      } else if (actionType === 'DAMAGE') {
        if (qty <= 0 || qty > currentAvailable) {
          toast.error(`Invalid quantity. Max available: ${currentAvailable}`);
          return;
        }
        if (!reason.trim()) {
          toast.error('Please specify the damage reason / symptoms');
          return;
        }
        const res = markDamaged({
          itemCode: item.code,
          qty,
          reason,
          reportedBy: reportedBy || 'Staff Member',
          actor: 'Lab Staff',
        });
        if (res.success) {
          toast.success(`Logged ${qty} units of ${item.code} as damaged/faulty`);
          onOpenChange(false);
        } else {
          toast.error(res.error || 'Failed to mark as damaged');
        }
      } else if (actionType === 'REPAIR') {
        const targetFaultyId = selectedFaultyId || (itemFaultyRecords[0]?.id ?? '');
        if (!targetFaultyId) {
          toast.error('No active faulty record selected to repair');
          return;
        }
        const res = repairItem({
          faultyId: targetFaultyId,
          note: reason || 'Repaired and restored to active pool',
          actor: 'Lab Technician',
        });
        if (res.success) {
          toast.success(`Item repaired! Restored to available inventory.`);
          onOpenChange(false);
        } else {
          toast.error(res.error || 'Failed to record repair');
        }
      } else if (actionType === 'WRITE_OFF') {
        if (qty <= 0) {
          toast.error('Quantity must be greater than 0');
          return;
        }
        if (!reason.trim()) {
          toast.error('Mandatory write-off justification required for audit');
          return;
        }
        const res = writeOff({
          itemCode: item.code,
          qty,
          reason,
          faultyId: selectedFaultyId || undefined,
          actor: 'Lab Director',
        });
        if (res.success) {
          toast.success(`Wrote off ${qty} units of ${item.code} from inventory`);
          onOpenChange(false);
        } else {
          toast.error(res.error || 'Failed to write off item');
        }
      } else if (actionType === 'CYCLE_ADJUST') {
        if (actualPhysicalCount < 0) {
          toast.error('Physical count cannot be negative');
          return;
        }
        if (!reason.trim()) {
          toast.error('Mandatory reason required for physical inventory adjustment');
          return;
        }
        const res = adjustStock({
          itemCode: item.code,
          actualCount: actualPhysicalCount,
          reason,
          actor: 'Inventory Auditor',
        });
        if (res.success) {
          toast.success(`Cycle count recorded. Stock adjusted to ${actualPhysicalCount}`);
          onOpenChange(false);
        } else {
          toast.error(res.error || 'Failed to record adjustment');
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sliders className="h-5 w-5 text-brand-600" />
              Adjust Stock & Movements
            </DialogTitle>
            <DialogDescription className="text-xs">
              Record verified physical movements. All adjustments create an immutable ledger audit trail.
            </DialogDescription>
          </DialogHeader>

          {/* Item Quick Overview */}
          <div className="my-3 rounded-lg border border-border bg-muted/40 p-3 flex items-center justify-between text-xs">
            <div>
              <span className="font-mono font-bold text-slate-900 dark:text-slate-100">{item.code}</span>
              <p className="font-medium text-slate-700 dark:text-slate-300 truncate max-w-xs">{item.name}</p>
            </div>
            <div className="text-right">
              <div className="font-semibold text-emerald-600 dark:text-emerald-400">
                {currentAvailable} {item.unit} available
              </div>
              <div className="text-[11px] text-muted-foreground">
                Total: {currentTotal} · Damaged: {currentDamaged}
              </div>
            </div>
          </div>

          {/* Action Tabs Selector */}
          <div className="grid grid-cols-5 gap-1 p-1 bg-muted rounded-md mb-4 text-[11px] font-medium">
            <button
              type="button"
              onClick={() => setActionType('RECEIVE')}
              className={`py-1.5 rounded transition-all text-center ${
                actionType === 'RECEIVE'
                  ? 'bg-background font-semibold text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Receive
            </button>
            <button
              type="button"
              onClick={() => setActionType('DAMAGE')}
              className={`py-1.5 rounded transition-all text-center ${
                actionType === 'DAMAGE'
                  ? 'bg-background font-semibold text-rose-600 shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Damage
            </button>
            <button
              type="button"
              onClick={() => setActionType('REPAIR')}
              className={`py-1.5 rounded transition-all text-center ${
                actionType === 'REPAIR'
                  ? 'bg-background font-semibold text-indigo-600 shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Repair
            </button>
            <button
              type="button"
              onClick={() => setActionType('WRITE_OFF')}
              className={`py-1.5 rounded transition-all text-center ${
                actionType === 'WRITE_OFF'
                  ? 'bg-background font-semibold text-amber-600 shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Write Off
            </button>
            <button
              type="button"
              onClick={() => setActionType('CYCLE_ADJUST')}
              className={`py-1.5 rounded transition-all text-center ${
                actionType === 'CYCLE_ADJUST'
                  ? 'bg-background font-semibold text-slate-800 dark:text-slate-200 shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Count Audit
            </button>
          </div>

          {/* Dynamic Form Body */}
          <div className="space-y-3.5">
            {actionType === 'RECEIVE' && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">Quantity to Receive</Label>
                    <Input
                      type="number"
                      min="1"
                      value={qty}
                      onChange={(e) => setQty(parseInt(e.target.value) || 0)}
                      required
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Unit Cost (₹)</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={unitCost}
                      onChange={(e) => setUnitCost(parseFloat(e.target.value) || 0)}
                    />
                  </div>
                </div>
                <div>
                  <Label className="text-xs">Supplier / Vendor</Label>
                  <Input
                    value={supplier}
                    onChange={(e) => setSupplier(e.target.value)}
                    placeholder="e.g. Robu.in, ElectronicsComp"
                  />
                </div>
                <div>
                  <Label className="text-xs">Invoice / Purchase Reference Note</Label>
                  <Input
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="e.g. PO-2026-031 batch delivery"
                  />
                </div>
              </>
            )}

            {actionType === 'DAMAGE' && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">Damaged Quantity</Label>
                    <Input
                      type="number"
                      min="1"
                      max={currentAvailable}
                      value={qty}
                      onChange={(e) => setQty(parseInt(e.target.value) || 0)}
                      required
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Reported By</Label>
                    <Input
                      value={reportedBy}
                      onChange={(e) => setReportedBy(e.target.value)}
                      placeholder="Student / Lab Staff"
                    />
                  </div>
                </div>
                <div>
                  <Label className="text-xs">Failure Symptom / Defect Description</Label>
                  <Input
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="e.g. Short circuit, bent pins, no power LED"
                    required
                  />
                </div>
                <p className="text-[11px] text-muted-foreground italic">
                  Note: Marking an item damaged will transfer it to the Faulty Equipment register and
                  decrement available stock immediately.
                </p>
              </>
            )}

            {actionType === 'REPAIR' && (
              <>
                {itemFaultyRecords.length === 0 ? (
                  <div className="p-4 rounded-md bg-amber-50 dark:bg-amber-950/20 text-amber-800 dark:text-amber-300 text-xs text-center">
                    No active faulty equipment tickets found for {item.code}.
                  </div>
                ) : (
                  <div>
                    <Label className="text-xs">Select Faulty Ticket to Mark Repaired</Label>
                    <Select value={selectedFaultyId} onValueChange={setSelectedFaultyId}>
                      <SelectTrigger className="mt-1 text-xs">
                        <SelectValue placeholder="Choose ticket to clear..." />
                      </SelectTrigger>
                      <SelectContent>
                        {itemFaultyRecords.map((f) => (
                          <SelectItem key={f.id} value={f.id}>
                            {f.id} - {f.reason} ({f.reportedBy})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                <div>
                  <Label className="text-xs">Technician Repair Notes</Label>
                  <Input
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="e.g. Replaced diode, re-soldered header pins"
                  />
                </div>
              </>
            )}

            {actionType === 'WRITE_OFF' && (
              <>
                <div>
                  <Label className="text-xs">Quantity to Scrap / Write Off</Label>
                  <Input
                    type="number"
                    min="1"
                    max={currentDamaged > 0 ? currentDamaged : currentAvailable}
                    value={qty}
                    onChange={(e) => setQty(parseInt(e.target.value) || 0)}
                    required
                  />
                  <span className="text-[11px] text-muted-foreground">
                    Available: {currentAvailable} | Damaged pool: {currentDamaged}
                  </span>
                </div>
                <div>
                  <Label className="text-xs">Justification (Required for Audit)</Label>
                  <Input
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="e.g. IC burnt beyond repair, scrap disposal"
                    required
                  />
                </div>
              </>
            )}

            {actionType === 'CYCLE_ADJUST' && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">Actual Physical Count</Label>
                    <Input
                      type="number"
                      min="0"
                      value={actualPhysicalCount}
                      onChange={(e) => setActualPhysicalCount(parseInt(e.target.value) || 0)}
                      required
                    />
                  </div>
                  <div className="flex flex-col justify-end text-xs">
                    <span className="text-muted-foreground">Discrepancy:</span>
                    <span
                      className={`font-bold font-mono text-sm ${
                        actualPhysicalCount - currentAvailable === 0
                          ? 'text-muted-foreground'
                          : actualPhysicalCount - currentAvailable > 0
                          ? 'text-emerald-600'
                          : 'text-rose-600'
                      }`}
                    >
                      {actualPhysicalCount - currentAvailable > 0 ? '+' : ''}
                      {actualPhysicalCount - currentAvailable} units
                    </span>
                  </div>
                </div>
                <div>
                  <Label className="text-xs">Audit Explanation (Mandatory)</Label>
                  <Input
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="e.g. Q4 Physical stock take discrepancy"
                    required
                  />
                </div>
              </>
            )}
          </div>

          <DialogFooter className="mt-5 border-t pt-3">
            <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              variant={
                actionType === 'DAMAGE'
                  ? 'destructive'
                  : actionType === 'WRITE_OFF'
                  ? 'destructive'
                  : 'brand'
              }
              disabled={isSubmitting}
            >
              Confirm Movement
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
