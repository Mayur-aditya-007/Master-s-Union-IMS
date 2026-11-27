'use client';

import React, { useState } from 'react';
import {
  Flame,
  Plus,
  Trash2,
  CheckCircle2,
  Send,
  User,
  Package,
  Sparkles,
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useInventoryStore } from '@/store/useInventoryStore';
import { Item } from '@/types';
import { toast } from 'sonner';

interface BatchRow {
  id: string;
  itemCode: string;
  qty: number;
  usedBy: string;
  project: string;
}

export function ConsumptionForm() {
  const items = useInventoryStore((state) => state.items);
  const getItemDerived = useInventoryStore((state) => state.getItemDerived);
  const consumeStock = useInventoryStore((state) => state.consumeStock);

  // Mode: single | batch
  const [mode, setMode] = useState<'single' | 'batch'>('single');

  // Single form states
  const [singleItemCode, setSingleItemCode] = useState<string>('');
  const [singleQty, setSingleQty] = useState<number>(1);
  const [singleUsedBy, setSingleUsedBy] = useState<string>('Robotics Workshop');
  const [singleProject, setSingleProject] = useState<string>('');
  const [singleNote, setSingleNote] = useState<string>('');

  // Batch rows
  const [batchRows, setBatchRows] = useState<BatchRow[]>([
    { id: '1', itemCode: '', qty: 1, usedBy: 'Daily Lab Users', project: 'General Prototyping' },
    { id: '2', itemCode: '', qty: 1, usedBy: 'Daily Lab Users', project: 'General Prototyping' },
  ]);

  // Consumables only
  const consumableItems = items.filter((i) => i.kind === 'consumable');

  // Single derived stock
  const singleDerived = singleItemCode ? getItemDerived(singleItemCode) : null;
  const singleAvail = singleDerived?.available ?? 0;

  const handleSingleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!singleItemCode) {
      toast.error('Please choose a consumable item');
      return;
    }
    if (singleQty <= 0) {
      toast.error('Quantity must be greater than 0');
      return;
    }
    if (singleQty > singleAvail) {
      toast.error(`Cannot consume ${singleQty}. Only ${singleAvail} available in bin.`);
      return;
    }

    const res = consumeStock({
      itemCode: singleItemCode,
      qty: singleQty,
      usedBy: singleUsedBy,
      project: singleProject,
      note: singleNote,
      actor: 'Lab Assistant',
    });

    if (res.success) {
      toast.success(`Logged consumption of ${singleQty} units of ${singleItemCode}.`);
      setSingleQty(1);
      setSingleNote('');
    } else {
      toast.error(res.error || 'Failed to log consumption');
    }
  };

  const addBatchRow = () => {
    setBatchRows([
      ...batchRows,
      {
        id: String(Date.now()),
        itemCode: '',
        qty: 1,
        usedBy: 'Daily Lab Users',
        project: 'General Prototyping',
      },
    ]);
  };

  const removeBatchRow = (id: string) => {
    if (batchRows.length <= 1) return;
    setBatchRows(batchRows.filter((r) => r.id !== id));
  };

  const updateBatchRow = (id: string, updates: Partial<BatchRow>) => {
    setBatchRows(batchRows.map((r) => (r.id === id ? { ...r, ...updates } : r)));
  };

  const handleBatchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validRows = batchRows.filter((r) => r.itemCode && r.qty > 0);

    if (validRows.length === 0) {
      toast.error('Please configure at least one valid row with SKU and quantity.');
      return;
    }

    let successCount = 0;
    for (const row of validRows) {
      const res = consumeStock({
        itemCode: row.itemCode,
        qty: row.qty,
        usedBy: row.usedBy || 'End-of-Day Shift Audit',
        project: row.project,
        note: 'End-of-day batch consumption log',
        actor: 'Lab Manager',
      });
      if (res.success) successCount++;
    }

    toast.success(`Successfully recorded batch consumption across ${successCount} items.`);
    // Reset batch rows
    setBatchRows([
      { id: '1', itemCode: '', qty: 1, usedBy: 'Daily Lab Users', project: 'General Prototyping' },
      { id: '2', itemCode: '', qty: 1, usedBy: 'Daily Lab Users', project: 'General Prototyping' },
    ]);
  };

  return (
    <div className="space-y-4">
      {/* Mode switcher tabs */}
      <div className="flex items-center justify-between">
        <div className="inline-flex items-center rounded-lg border border-border bg-muted/40 p-1 text-xs font-medium">
          <button
            type="button"
            onClick={() => setMode('single')}
            className={`px-3 py-1 rounded-md transition-all ${
              mode === 'single'
                ? 'bg-background text-foreground shadow-xs font-semibold'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Single Entry Quick Log
          </button>
          <button
            type="button"
            onClick={() => setMode('batch')}
            className={`px-3 py-1 rounded-md transition-all ${
              mode === 'batch'
                ? 'bg-background text-foreground shadow-xs font-semibold'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            End-of-Day Multi-Line Batch Entry
          </button>
        </div>

        <span className="text-xs text-muted-foreground">
          {consumableItems.length} consumable catalog SKUs (solder, filament, fasteners, wires, tapes)
        </span>
      </div>

      {mode === 'single' ? (
        /* Single Item Logger */
        <div className="max-w-xl rounded-xl border border-border bg-card p-5 shadow-xs">
          <form onSubmit={handleSingleSubmit} className="space-y-4">
            <div>
              <Label className="text-xs">Consumable SKU</Label>
              <Select value={singleItemCode} onValueChange={setSingleItemCode}>
                <SelectTrigger className="mt-1 text-xs">
                  <SelectValue placeholder="Select consumable..." />
                </SelectTrigger>
                <SelectContent>
                  {consumableItems.map((item) => {
                    const der = getItemDerived(item.code);
                    const avail = der?.available ?? 0;
                    return (
                      <SelectItem key={item.code} value={item.code}>
                        <div className="flex items-center justify-between gap-3 w-full">
                          <span className="font-mono font-bold">{item.code}</span>
                          <span className="truncate max-w-[200px]">{item.name}</span>
                          <span className="text-[10px] text-muted-foreground font-mono ml-auto">
                            {avail} {item.unit} avail
                          </span>
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>

              {singleItemCode && (
                <div className="mt-1.5 flex items-center justify-between text-[11px] p-2 rounded bg-muted/40">
                  <span className="text-muted-foreground">Current Available in Bin:</span>
                  <span
                    className={`font-mono font-bold ${
                      singleAvail > 0 ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {singleAvail} in stock
                  </span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Quantity Used</Label>
                <Input
                  type="number"
                  min="1"
                  max={Math.max(1, singleAvail)}
                  value={singleQty}
                  onChange={(e) => setSingleQty(parseInt(e.target.value) || 1)}
                  className="mt-1 text-xs font-mono font-bold"
                  required
                />
              </div>

              <div>
                <Label className="text-xs">Consumed By / Student / Cohort</Label>
                <Input
                  value={singleUsedBy}
                  onChange={(e) => setSingleUsedBy(e.target.value)}
                  placeholder="e.g. IoT Cohort Batch 2"
                  className="mt-1 text-xs"
                  required
                />
              </div>
            </div>

            <div>
              <Label className="text-xs">Project / Workshop Purpose</Label>
              <Input
                value={singleProject}
                onChange={(e) => setSingleProject(e.target.value)}
                placeholder="e.g. 3D Print Lab, Capstone Chassis Welding"
                className="mt-1 text-xs"
              />
            </div>

            <div>
              <Label className="text-xs">Notes / Scrap Reason</Label>
              <Input
                value={singleNote}
                onChange={(e) => setSingleNote(e.target.value)}
                placeholder="e.g. Used for laser cut assembly and prototyping"
                className="mt-1 text-xs"
              />
            </div>

            <Button
              type="submit"
              variant="brand"
              className="w-full text-xs shadow-xs"
              disabled={singleAvail === 0}
            >
              <Flame className="mr-1.5 h-3.5 w-3.5" /> Record Consumption
            </Button>
          </form>
        </div>
      ) : (
        /* End-of-Day Multi-Line Batch Entry */
        <div className="rounded-xl border border-border bg-card p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-foreground">
                End-of-Day Shift Batch Consumption
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Quickly audit and record daily workshop usage (solder rolls, PLA spools, jumper bundles, fasteners) in one batch.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addBatchRow}
              className="h-8 text-xs"
            >
              <Plus className="mr-1 h-3 w-3" /> Add Row
            </Button>
          </div>

          <form onSubmit={handleBatchSubmit} className="space-y-4">
            <div className="rounded-md border border-border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-1/3">Consumable SKU</TableHead>
                    <TableHead className="w-24 text-right">Quantity</TableHead>
                    <TableHead>Used By / Cohort</TableHead>
                    <TableHead>Project / Purpose</TableHead>
                    <TableHead className="w-12"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {batchRows.map((row) => {
                    const der = row.itemCode ? getItemDerived(row.itemCode) : null;
                    const avail = der?.available ?? 0;
                    return (
                      <TableRow key={row.id}>
                        <TableCell>
                          <Select
                            value={row.itemCode}
                            onValueChange={(val) => updateBatchRow(row.id, { itemCode: val })}
                          >
                            <SelectTrigger className="h-8 text-xs">
                              <SelectValue placeholder="Choose SKU..." />
                            </SelectTrigger>
                            <SelectContent>
                              {consumableItems.map((item) => (
                                <SelectItem key={item.code} value={item.code}>
                                  <span className="font-mono font-bold mr-2">{item.code}</span>
                                  <span>{item.name}</span>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {row.itemCode && (
                            <span className="text-[10px] text-muted-foreground ml-1">
                              Avail: {avail}
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <Input
                            type="number"
                            min="1"
                            value={row.qty}
                            onChange={(e) =>
                              updateBatchRow(row.id, { qty: parseInt(e.target.value) || 1 })
                            }
                            className="h-8 text-xs font-mono font-bold text-right"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            value={row.usedBy}
                            onChange={(e) => updateBatchRow(row.id, { usedBy: e.target.value })}
                            className="h-8 text-xs"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            value={row.project}
                            onChange={(e) => updateBatchRow(row.id, { project: e.target.value })}
                            className="h-8 text-xs"
                          />
                        </TableCell>
                        <TableCell>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 p-0 text-muted-foreground hover:text-rose-600"
                            onClick={() => removeBatchRow(row.id)}
                            disabled={batchRows.length <= 1}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            <div className="flex justify-end gap-2">
              <Button type="submit" variant="brand" size="sm" className="text-xs">
                <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" /> Submit End-of-Day Batch
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
