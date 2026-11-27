'use client';

import React from 'react';
import Link from 'next/link';
import { QRCodeSVG } from 'qrcode.react';
import {
  Printer,
  Sliders,
  ExternalLink,
  MapPin,
  Clock,
  Truck,
  IndianRupee,
  Layers,
  History,
  AlertCircle,
  FileText,
  Tag,
  Shield,
  Edit2,
} from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useInventoryStore } from '@/store/useInventoryStore';
import { Item, LedgerEntry } from '@/types';
import { ZONE_MAP } from '@/lib/codes';
import { formatINR, formatDate, formatDateTime, formatRelativeTime } from '@/lib/format';
import { getItemStatusBadge } from '@/lib/status';

interface ItemDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: Item | null;
  onOpenAdjust: (item: Item) => void;
  onOpenPrint: (item: Item) => void;
  onEditItem?: (item: Item) => void;
}

export function ItemDrawer({
  open,
  onOpenChange,
  item,
  onOpenAdjust,
  onOpenPrint,
  onEditItem,
}: ItemDrawerProps) {
  const getItemDerived = useInventoryStore((state) => state.getItemDerived);
  const ledger = useInventoryStore((state) => state.ledger);

  if (!item) return null;

  const derived = getItemDerived(item.code);
  const zoneMeta = ZONE_MAP[item.zone];
  const itemLedger = ledger
    .filter((l) => l.itemCode === item.code)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const available = derived?.available ?? 0;
  const issued = derived?.issued ?? 0;
  const damaged = derived?.damaged ?? 0;
  const total = derived?.total ?? 0;
  const daysOfStock = derived?.daysOfStockRemaining;
  const avgDaily = derived?.avgDailyUse30d ?? 0;
  const statusMeta = derived ? getItemStatusBadge(derived.status) : { label: 'Unknown', variant: 'outline' as const, color: 'text-slate-600 bg-slate-100' };

  const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'https://mu-makers-lab.edu';
  const itemLandingUrl = `${baseUrl}/inventory/${item.code}`;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-xl md:max-w-2xl overflow-y-auto p-6">
        <SheetHeader className="text-left space-y-1.5 pb-4 border-b">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-mono text-base font-black tracking-tight text-slate-900 dark:text-slate-100">
                {item.code}
              </span>
              <Badge variant="outline" className={`text-xs ${statusMeta.color}`}>
                {statusMeta.label}
              </Badge>
              <Badge variant="secondary" className="text-xs">
                {item.kind}
              </Badge>
            </div>

            <div className="flex items-center gap-1.5 mr-6">
              {onEditItem && (
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 text-xs"
                  onClick={() => onEditItem(item)}
                >
                  <Edit2 className="h-3.5 w-3.5 mr-1" /> Edit
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                className="h-8 text-xs"
                onClick={() => onOpenPrint(item)}
              >
                <Printer className="h-3.5 w-3.5 mr-1" /> Label
              </Button>
              <Button
                variant="brand"
                size="sm"
                className="h-8 text-xs"
                onClick={() => onOpenAdjust(item)}
              >
                <Sliders className="h-3.5 w-3.5 mr-1" /> Adjust
              </Button>
            </div>
          </div>

          <SheetTitle className="text-lg font-bold text-foreground">
            {item.name}
          </SheetTitle>
          <SheetDescription className="text-xs text-muted-foreground line-clamp-2">
            {item.description || 'No detailed technical description provided.'}
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6 py-4">
          {/* Top Info Grid: Stock Quantities */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2.5">
              Current Stock Breakdown
            </h4>
            <div className="grid grid-cols-4 gap-2.5">
              <div className="rounded-lg border border-emerald-200 bg-emerald-50/40 dark:border-emerald-900/50 dark:bg-emerald-950/20 p-3 text-center">
                <span className="text-[10px] font-medium text-emerald-700 dark:text-emerald-400 uppercase">
                  Available
                </span>
                <div className="text-xl font-bold font-mono text-emerald-800 dark:text-emerald-200 mt-0.5">
                  {available}
                </div>
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400">{item.unit}</span>
              </div>

              <div className="rounded-lg border border-amber-200 bg-amber-50/40 dark:border-amber-900/50 dark:bg-amber-950/20 p-3 text-center">
                <span className="text-[10px] font-medium text-amber-700 dark:text-amber-400 uppercase">
                  Issued
                </span>
                <div className="text-xl font-bold font-mono text-amber-800 dark:text-amber-200 mt-0.5">
                  {issued}
                </div>
                <span className="text-[10px] text-amber-600 dark:text-amber-400">on loan</span>
              </div>

              <div className="rounded-lg border border-rose-200 bg-rose-50/40 dark:border-rose-900/50 dark:bg-rose-950/20 p-3 text-center">
                <span className="text-[10px] font-medium text-rose-700 dark:text-rose-400 uppercase">
                  Damaged
                </span>
                <div className="text-xl font-bold font-mono text-rose-800 dark:text-rose-200 mt-0.5">
                  {damaged}
                </div>
                <span className="text-[10px] text-rose-600 dark:text-rose-400">in repair</span>
              </div>

              <div className="rounded-lg border border-border bg-card p-3 text-center">
                <span className="text-[10px] font-medium text-muted-foreground uppercase">
                  Total System
                </span>
                <div className="text-xl font-bold font-mono text-foreground mt-0.5">
                  {total}
                </div>
                <span className="text-[10px] text-muted-foreground">Min: {item.minStock}</span>
              </div>
            </div>

            {/* Velocity Bar */}
            <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground bg-muted/40 p-2.5 rounded-md">
              <div className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-brand-600" />
                <span>30-Day Velocity:</span>
                <span className="font-semibold text-foreground">
                  {avgDaily.toFixed(2)} {item.unit}/day
                </span>
              </div>
              <div>
                <span>Runway: </span>
                <span className="font-semibold text-foreground">
                  {daysOfStock === 999 ? '90+ days' : `${daysOfStock ?? 0} days`}
                </span>
              </div>
            </div>
          </div>

          <Separator />

          {/* Location & Specifications */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" /> Storage Location
              </h4>
              <div className="rounded-md border border-border p-3 space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Zone:</span>
                  <div className="flex items-center gap-1.5 font-semibold">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: zoneMeta?.color || zoneMeta?.colorHex || '#64748B' }}
                    />
                    <span>Zone {item.zone} ({zoneMeta?.name || 'General'})</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Bin / Drawer:</span>
                  <span className="font-mono font-semibold">{item.bin}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Shelf / Level:</span>
                  <span className="font-semibold">{item.shelf}</span>
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1.5">
                <IndianRupee className="h-3.5 w-3.5" /> Procurement & Cost
              </h4>
              <div className="rounded-md border border-border p-3 space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Unit Cost:</span>
                  <span className="font-mono font-semibold text-foreground">
                    {formatINR(item.unitCost)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Total Valuation:</span>
                  <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
                    {formatINR(item.unitCost * total)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Supplier:</span>
                  <span className="font-medium truncate max-w-[120px]">{item.supplier || 'N/A'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Lead Time:</span>
                  <span>{item.leadTimeDays} days</span>
                </div>
              </div>
            </div>
          </div>

          {/* Asset Units Tracking (if applicable) */}
          {item.assetTracking && item.assetUnits && item.assetUnits.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1.5">
                <Shield className="h-3.5 w-3.5 text-brand-600" /> Individual Tracked Asset Units ({item.assetUnits.length})
              </h4>
              <div className="rounded-md border border-border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs py-1.5">Asset Tag</TableHead>
                      <TableHead className="text-xs py-1.5">Serial No</TableHead>
                      <TableHead className="text-xs py-1.5">Status</TableHead>
                      <TableHead className="text-xs py-1.5">Condition</TableHead>
                      <TableHead className="text-xs py-1.5 text-right">Current Holder</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {item.assetUnits.map((u) => (
                      <TableRow key={u.tag}>
                        <TableCell className="font-mono font-bold text-xs py-1.5">{u.tag}</TableCell>
                        <TableCell className="font-mono text-xs py-1.5 text-muted-foreground">
                          {u.serialNumber || '—'}
                        </TableCell>
                        <TableCell className="py-1.5">
                          <span
                            className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                              u.status === 'AVAILABLE'
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                : u.status === 'ISSUED'
                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                                : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                            }`}
                          >
                            {u.status}
                          </span>
                        </TableCell>
                        <TableCell className="text-xs py-1.5 text-muted-foreground">{u.condition}</TableCell>
                        <TableCell className="text-xs py-1.5 text-right font-medium">
                          {u.holderName || 'In Bin'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {/* QR Code Quick Scan & Landing Link */}
          <div className="rounded-lg border border-border bg-muted/20 p-4 flex items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-xs font-semibold text-foreground">Direct QR Landing Page</span>
              <p className="text-[11px] text-muted-foreground">
                Mobile scanning route for lab benches, instant checkouts, and student quick access.
              </p>
              <Link
                href={`/inventory/${item.code}`}
                className="inline-flex items-center gap-1 text-xs text-brand-600 hover:underline font-semibold mt-1"
              >
                Open Landing View <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
            <div className="bg-white p-2 rounded border border-border shadow-2xs shrink-0">
              <QRCodeSVG value={itemLandingUrl} size={64} level="M" />
            </div>
          </div>

          <Separator />

          {/* Ledger Transaction History */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1.5">
              <History className="h-3.5 w-3.5" /> Immutable Movement Ledger ({itemLedger.length} events)
            </h4>

            <div className="rounded-md border border-border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-xs py-2">Date / Time</TableHead>
                    <TableHead className="text-xs py-2">Type</TableHead>
                    <TableHead className="text-xs py-2 text-right">Delta</TableHead>
                    <TableHead className="text-xs py-2 text-right">Balance</TableHead>
                    <TableHead className="text-xs py-2">Reference / Note</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {itemLedger.slice(0, 8).map((tx) => (
                    <TableRow key={tx.id}>
                      <TableCell className="text-[11px] py-1.5 text-muted-foreground">
                        {formatDateTime(tx.timestamp)}
                      </TableCell>
                      <TableCell className="py-1.5">
                        <Badge
                          variant="outline"
                          className={`text-[10px] py-0 font-mono ${
                            tx.type === 'RECEIVE'
                              ? 'border-emerald-300 text-emerald-700 bg-emerald-50 dark:bg-emerald-950/30'
                              : tx.type === 'ISSUE'
                              ? 'border-amber-300 text-amber-700 bg-amber-50 dark:bg-amber-950/30'
                              : tx.type === 'RETURN'
                              ? 'border-blue-300 text-blue-700 bg-blue-50 dark:bg-blue-950/30'
                              : tx.type === 'CONSUME'
                              ? 'border-purple-300 text-purple-700 bg-purple-50 dark:bg-purple-950/30'
                              : 'border-rose-300 text-rose-700 bg-rose-50 dark:bg-rose-950/30'
                          }`}
                        >
                          {tx.type}
                        </Badge>
                      </TableCell>
                      <TableCell
                        className={`text-right font-mono font-semibold text-xs py-1.5 ${
                          tx.effect.available > 0
                            ? 'text-emerald-600'
                            : tx.effect.available < 0
                            ? 'text-rose-600'
                            : 'text-muted-foreground'
                        }`}
                      >
                        {tx.effect.available > 0 ? `+${tx.effect.available}` : tx.effect.available}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs py-1.5 font-bold">
                        {tx.qty}
                      </TableCell>
                      <TableCell className="text-[11px] py-1.5 text-muted-foreground max-w-[140px] truncate">
                        {tx.note || tx.refId || 'Standard movement'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
