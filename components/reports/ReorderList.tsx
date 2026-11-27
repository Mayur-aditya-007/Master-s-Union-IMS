'use client';

import React, { useState } from 'react';
import {
  ShoppingCart,
  Download,
  PackageCheck,
  Plus,
  Truck,
  CheckCircle2,
  Clock,
  IndianRupee,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useInventoryStore } from '@/store/useInventoryStore';
import { getReplenishmentList } from '@/lib/analytics';
import { formatINR, formatDate } from '@/lib/format';
import { downloadCSV, exportReplenishmentToCSV } from '@/lib/csv';
import { toast } from 'sonner';

export function ReorderList() {
  const items = useInventoryStore((state) => state.items);
  const ledger = useInventoryStore((state) => state.ledger);
  const purchaseOrders = useInventoryStore((state) => state.purchaseOrders);
  const createPO = useInventoryStore((state) => state.createPO);
  const receivePO = useInventoryStore((state) => state.receivePO);

  const [isPoDialogOpen, setIsPoDialogOpen] = useState(false);
  const [poSupplier, setPoSupplier] = useState('Robu.in');
  const [poDeliveryDate, setPoDeliveryDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 5);
    return d.toISOString().split('T')[0];
  });
  const [poNotes, setPoNotes] = useState('Bulk restocking order for makerspace lab components');

  // Compute reorder list
  const reorderItems = getReplenishmentList(items, ledger, purchaseOrders);
  const totalReorderValuation = reorderItems.reduce((acc, curr) => acc + (curr.totalEstCost || 0), 0);

  const handleExportCSV = () => {
    const csv = exportReplenishmentToCSV(reorderItems);
    downloadCSV(`mu-makers-replenishment-order-${new Date().toISOString().split('T')[0]}`, csv);
    toast.success(`Exported ${reorderItems.length} replenishment SKUs to CSV.`);
  };

  const handleCreatePO = (e: React.FormEvent) => {
    e.preventDefault();
    if (reorderItems.length === 0) {
      toast.error('No items currently need replenishment');
      return;
    }

    const poItems = reorderItems.map((r) => ({
      itemCode: r.item.code,
      itemName: r.item.name,
      qty: r.suggestedQty,
      unitCost: r.item.unitCost,
    }));

    const res = createPO({
      supplier: poSupplier,
      expectedDelivery: poDeliveryDate,
      items: poItems,
      notes: poNotes,
    });

    if (res.success) {
      toast.success(`Created Purchase Order ${res.poId} with ${poItems.length} line items.`);
      setIsPoDialogOpen(false);
    } else {
      toast.error('Failed to create purchase order');
    }
  };

  const handleReceivePO = (poId: string) => {
    const res = receivePO(poId, 'Lab Manager');
    if (res.success) {
      toast.success(`Received Delivery for ${poId}! Stock received into catalog with ledger audit entries.`);
    } else {
      toast.error(res.error || 'Failed to receive purchase order');
    }
  };

  const openPOs = purchaseOrders.filter((po) => po.status === 'OPEN' || po.status === 'ORDERED');

  return (
    <div className="space-y-6">
      {/* Replenishment Banner */}
      <div className="rounded-xl border border-amber-200 bg-amber-50/40 dark:border-amber-900/50 dark:bg-amber-950/20 p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-md bg-amber-100 text-amber-700 dark:bg-amber-900/60 dark:text-amber-300">
              <ShoppingCart className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-amber-950 dark:text-amber-200">
                Automated Replenishment & Reorder Generator
              </h3>
              <p className="text-xs text-amber-800/80 dark:text-amber-300/80 mt-0.5">
                Suggested order formulas: <code>Target Max - Available - In-Flight Open POs</code>.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              onClick={handleExportCSV}
              variant="outline"
              size="sm"
              disabled={reorderItems.length === 0}
              className="h-8 text-xs bg-background"
            >
              <Download className="mr-1.5 h-3.5 w-3.5" /> Export PO CSV
            </Button>
            <Button
              onClick={() => setIsPoDialogOpen(true)}
              variant="brand"
              size="sm"
              disabled={reorderItems.length === 0}
              className="h-8 text-xs shadow-xs"
            >
              <Plus className="mr-1.5 h-3.5 w-3.5" /> Create Purchase Order
            </Button>
          </div>
        </div>
      </div>

      {/* Active Purchase Orders in Transit */}
      {openPOs.length > 0 && (
        <div className="rounded-xl border border-blue-200 bg-blue-50/30 dark:border-blue-900/40 dark:bg-blue-950/20 p-4 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-blue-900 dark:text-blue-300 flex items-center gap-1.5">
            <Truck className="h-4 w-4" /> Open Purchase Orders In Transit ({openPOs.length})
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {openPOs.map((po) => (
              <div
                key={po.id}
                className="rounded-lg border border-border bg-card p-3.5 shadow-xs flex items-center justify-between"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-xs text-foreground">{po.id}</span>
                    <Badge variant="outline" className="text-[10px] py-0 bg-blue-50 text-blue-700">
                      In Transit
                    </Badge>
                  </div>
                  <p className="text-xs font-medium text-muted-foreground mt-0.5">
                    Vendor: <span className="text-foreground">{po.supplier}</span> · {po.items.length} items
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Expected: {formatDate(po.expectedDelivery)} · {formatINR(po.totalCost)}
                  </p>
                </div>

                <Button
                  onClick={() => handleReceivePO(po.id)}
                  variant="brand"
                  size="sm"
                  className="h-8 text-xs"
                >
                  <PackageCheck className="mr-1.5 h-3.5 w-3.5" /> Receive Delivery
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Suggested Reorder Items Table */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Items Below Safety Min ({reorderItems.length} SKUs)
          </h4>
          <span className="text-xs font-mono font-bold text-foreground">
            Total Purchase Valuation: {formatINR(totalReorderValuation)}
          </span>
        </div>

        <div className="rounded-lg border border-border bg-card shadow-xs overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>SKU & Name</TableHead>
                <TableHead>Location</TableHead>
                <TableHead className="text-right">Available</TableHead>
                <TableHead className="text-right">Min Threshold</TableHead>
                <TableHead className="text-right">Target Max</TableHead>
                <TableHead className="text-right">On Order</TableHead>
                <TableHead className="text-right">Suggested Qty</TableHead>
                <TableHead className="text-right">Unit Cost</TableHead>
                <TableHead className="text-right">Total Cost</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reorderItems.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="h-32 text-center text-xs text-muted-foreground">
                    🎉 All stock levels are healthy! No items are currently below minimum safety thresholds.
                  </TableCell>
                </TableRow>
              ) : (
                reorderItems.map((r) => (
                  <TableRow key={r.item.code} className="text-xs hover:bg-muted/40">
                    <TableCell>
                      <div className="font-mono font-bold text-brand-600">{r.item.code}</div>
                      <div className="text-muted-foreground truncate max-w-xs">{r.item.name}</div>
                    </TableCell>
                    <TableCell>
                      <span className="text-xs font-medium">Zone {r.item.zone}</span>
                      <div className="font-mono text-[10px] text-muted-foreground">{r.item.bin}</div>
                    </TableCell>
                    <TableCell className="text-right font-mono font-bold text-amber-600">
                      {r.available} {r.item.unit}
                    </TableCell>
                    <TableCell className="text-right font-mono text-muted-foreground">
                      {r.item.minStock}
                    </TableCell>
                    <TableCell className="text-right font-mono text-muted-foreground">
                      {r.item.maxStock}
                    </TableCell>
                    <TableCell className="text-right font-mono text-blue-600">
                      {r.pendingOrderedQty}
                    </TableCell>
                    <TableCell className="text-right font-mono font-black text-emerald-600">
                      +{r.suggestedQty}
                    </TableCell>
                    <TableCell className="text-right font-mono text-muted-foreground">
                      {formatINR(r.item.unitCost)}
                    </TableCell>
                    <TableCell className="text-right font-mono font-bold text-foreground">
                      {formatINR(r.totalEstCost)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Create PO Dialog */}
      <Dialog open={isPoDialogOpen} onOpenChange={setIsPoDialogOpen}>
        <DialogContent className="max-w-md">
          <form onSubmit={handleCreatePO}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <ShoppingCart className="h-5 w-5 text-brand-600" />
                Generate Purchase Order
              </DialogTitle>
              <DialogDescription className="text-xs">
                Creates an open PO for {reorderItems.length} replenishment SKUs (
                {formatINR(totalReorderValuation)} total).
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3.5 my-4">
              <div>
                <Label className="text-xs">Vendor / Supplier</Label>
                <Input
                  value={poSupplier}
                  onChange={(e) => setPoSupplier(e.target.value)}
                  placeholder="e.g. Robu.in, ElectronicsComp, MakerBazaar"
                  className="mt-1 text-xs"
                  required
                />
              </div>

              <div>
                <Label className="text-xs">Expected Delivery Date</Label>
                <Input
                  type="date"
                  value={poDeliveryDate}
                  onChange={(e) => setPoDeliveryDate(e.target.value)}
                  className="mt-1 text-xs"
                  required
                />
              </div>

              <div>
                <Label className="text-xs">Purchase Order Notes</Label>
                <Input
                  value={poNotes}
                  onChange={(e) => setPoNotes(e.target.value)}
                  placeholder="e.g. Approved under Q4 Makerspace budget"
                  className="mt-1 text-xs"
                />
              </div>
            </div>

            <DialogFooter className="border-t pt-3">
              <Button type="button" variant="outline" size="sm" onClick={() => setIsPoDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="brand" size="sm" className="text-xs">
                Confirm &amp; Place PO
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
