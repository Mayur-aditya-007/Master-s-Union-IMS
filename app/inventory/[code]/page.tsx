'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowLeft,
  QrCode,
  MapPin,
  Clock,
  IndianRupee,
  Shield,
  History,
  Send,
  Sliders,
  AlertTriangle,
  Printer,
  ChevronRight,
  Sparkles,
  ExternalLink,
  Flame,
} from 'lucide-react';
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
import { StockAdjustDialog } from '@/components/inventory/StockAdjustDialog';
import { QrLabelDialog } from '@/components/inventory/QrLabelDialog';
import { useInventoryStore } from '@/store/useInventoryStore';
import { useHydrated } from '@/lib/hydration';
import { ZONE_MAP } from '@/lib/codes';
import { formatINR, formatDateTime, formatRelativeTime } from '@/lib/format';
import { getItemStatusBadge } from '@/lib/status';

export default function ItemDetailPage() {
  const params = useParams();
  const router = useRouter();
  const hydrated = useHydrated();
  const itemCode = (params?.code as string)?.toUpperCase();

  const [isAdjustOpen, setIsAdjustOpen] = useState(false);
  const [adjustAction, setAdjustAction] = useState<'RECEIVE' | 'DAMAGE' | 'REPAIR' | 'WRITE_OFF' | 'CYCLE_ADJUST'>('RECEIVE');
  const [isPrintOpen, setIsPrintOpen] = useState(false);

  const item = useInventoryStore((state) => state.items.find((i) => i.code === itemCode));
  const getItemDerived = useInventoryStore((state) => state.getItemDerived);
  const ledger = useInventoryStore((state) => state.ledger);

  if (!hydrated) {
    return (
      <div className="max-w-4xl mx-auto py-12 space-y-4 animate-pulse">
        <div className="h-6 w-32 bg-muted rounded" />
        <div className="h-40 bg-muted rounded-xl" />
        <div className="grid grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-muted rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 text-center rounded-2xl border border-border bg-card shadow-sm space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-950/50">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h2 className="text-lg font-bold text-foreground">Item SKU Not Found</h2>
        <p className="text-xs text-muted-foreground">
          No inventory record matches code <span className="font-mono font-bold text-foreground">{itemCode}</span>.
        </p>
        <Button onClick={() => router.push('/inventory')} variant="brand" className="w-full text-xs">
          <ArrowLeft className="mr-1.5 h-3.5 w-3.5" /> Back to Inventory Catalog
        </Button>
      </div>
    );
  }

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
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      {/* Top Breadcrumb & Navigation */}
      <div className="flex items-center justify-between">
        <Button
          onClick={() => router.push('/inventory')}
          variant="ghost"
          size="sm"
          className="h-8 text-xs text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="mr-1 h-3.5 w-3.5" /> Back to Inventory
        </Button>

        <div className="flex items-center gap-1.5">
          <Button
            onClick={() => setIsPrintOpen(true)}
            variant="outline"
            size="sm"
            className="h-8 text-xs"
          >
            <Printer className="mr-1.5 h-3.5 w-3.5" /> Print Label
          </Button>
          <Button
            onClick={() => {
              setAdjustAction('RECEIVE');
              setIsAdjustOpen(true);
            }}
            variant="brand"
            size="sm"
            className="h-8 text-xs"
          >
            <Sliders className="mr-1.5 h-3.5 w-3.5" /> Adjust Stock
          </Button>
        </div>
      </div>

      {/* Main Item Hero Banner */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
        <div className="flex flex-col md:flex-row items-start justify-between gap-6">
          <div className="flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xl font-black tracking-tight text-brand-600 dark:text-brand-400">
                {item.code}
              </span>
              <Badge variant="outline" className={`text-xs ${statusMeta.color}`}>
                {statusMeta.label}
              </Badge>
              <Badge variant="secondary" className="text-xs">
                {item.kind}
              </Badge>
              <Badge variant="outline" className="font-mono text-xs">
                {item.category}
              </Badge>
            </div>

            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
              {item.name}
            </h1>

            <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl">
              {item.description || 'General components and equipment for university prototyping.'}
            </p>

            {/* Quick action bar */}
            <div className="pt-3 flex flex-wrap items-center gap-2">
              {item.kind === 'component' && (
                <Button asChild variant="brand" size="sm" className="h-8 text-xs">
                  <Link href={`/allotments?item=${item.code}`}>
                    <Send className="mr-1.5 h-3.5 w-3.5" /> Issue to Student
                  </Link>
                </Button>
              )}

              {item.kind === 'consumable' && (
                <Button
                  onClick={() => router.push(`/reports?tab=consumption&item=${item.code}`)}
                  variant="brand"
                  size="sm"
                  className="h-8 text-xs"
                >
                  <Flame className="mr-1.5 h-3.5 w-3.5" /> Log Consumption
                </Button>
              )}

              <Button
                onClick={() => {
                  setAdjustAction('DAMAGE');
                  setIsAdjustOpen(true);
                }}
                variant="outline"
                size="sm"
                className="h-8 text-xs text-rose-600 border-rose-200 hover:bg-rose-50 dark:hover:bg-rose-950/20"
              >
                <AlertTriangle className="mr-1.5 h-3.5 w-3.5" /> Report Damaged
              </Button>
            </div>
          </div>

          {/* QR Code Container */}
          <div className="flex flex-col items-center justify-center p-3 rounded-xl border border-border bg-white text-slate-900 shadow-2xs shrink-0">
            <QRCodeSVG value={itemLandingUrl} size={110} level="M" />
            <span className="font-mono text-[10px] text-slate-500 mt-1 font-bold">BIN TAG SCAN</span>
          </div>
        </div>
      </div>

      {/* Glanceable Stock Level Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 dark:border-emerald-900/50 dark:bg-emerald-950/20 p-4">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            Available in Bin
          </span>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-3xl font-black font-mono text-emerald-800 dark:text-emerald-200">
              {available}
            </span>
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              {item.unit}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-emerald-700/80 dark:text-emerald-400/80">
            Ready for checkout or lab project use
          </p>
        </div>

        <div className="rounded-xl border border-amber-200 bg-amber-50/40 dark:border-amber-900/50 dark:bg-amber-950/20 p-4">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
            Issued (On Loan)
          </span>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-3xl font-black font-mono text-amber-800 dark:text-amber-200">
              {issued}
            </span>
            <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
              units
            </span>
          </div>
          <p className="mt-1 text-[11px] text-amber-700/80 dark:text-amber-400/80">
            Currently checked out with students
          </p>
        </div>

        <div className="rounded-xl border border-rose-200 bg-rose-50/40 dark:border-rose-900/50 dark:bg-rose-950/20 p-4">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-rose-700 dark:text-rose-400">
            Damaged / In Repair
          </span>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-3xl font-black font-mono text-rose-800 dark:text-rose-200">
              {damaged}
            </span>
            <span className="text-xs font-semibold text-rose-600 dark:text-rose-400">
              units
            </span>
          </div>
          <p className="mt-1 text-[11px] text-rose-700/80 dark:text-rose-400/80">
            Logged in maintenance register
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-4">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Total Inventory
          </span>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-3xl font-black font-mono text-foreground">
              {total}
            </span>
            <span className="text-xs font-semibold text-muted-foreground">
              units
            </span>
          </div>
          <p className="mt-1 text-[11px] text-muted-foreground">
            Min threshold: {item.minStock} · Target: {item.maxStock}
          </p>
        </div>
      </div>

      {/* Middle Specs & Location Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Physical Bin Location */}
        <div className="rounded-xl border border-border bg-card p-5 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-brand-600" /> Physical Lab Location
          </h3>
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between pb-1.5 border-b border-border/60">
              <span className="text-muted-foreground">Makerspace Zone:</span>
              <div className="flex items-center gap-1.5 font-bold">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: zoneMeta?.color || '#64748B' }}
                />
                <span>{item.zone} ({zoneMeta?.name || 'General'})</span>
              </div>
            </div>

            <div className="flex items-center justify-between pb-1.5 border-b border-border/60">
              <span className="text-muted-foreground">Bin / Drawer:</span>
              <span className="font-mono font-bold text-foreground">{item.bin}</span>
            </div>

            <div className="flex items-center justify-between pb-1.5 border-b border-border/60">
              <span className="text-muted-foreground">Shelf / Level:</span>
              <span className="font-semibold text-foreground">{item.shelf}</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Estimated Runway:</span>
              <span className="font-semibold text-foreground">
                {daysOfStock === 999 ? '90+ days (healthy)' : `${daysOfStock ?? 0} days of stock remaining`}
              </span>
            </div>
          </div>
        </div>

        {/* Procurement & Pricing */}
        <div className="rounded-xl border border-border bg-card p-5 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <IndianRupee className="h-4 w-4 text-emerald-600" /> Procurement & Financials
          </h3>
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between pb-1.5 border-b border-border/60">
              <span className="text-muted-foreground">Unit Replacement Cost:</span>
              <span className="font-mono font-bold text-foreground">{formatINR(item.unitCost)}</span>
            </div>

            <div className="flex items-center justify-between pb-1.5 border-b border-border/60">
              <span className="text-muted-foreground">Total Stock Valuation:</span>
              <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                {formatINR(item.unitCost * total)}
              </span>
            </div>

            <div className="flex items-center justify-between pb-1.5 border-b border-border/60">
              <span className="text-muted-foreground">Default Supplier:</span>
              <span className="font-medium text-foreground">{item.supplier || 'Makerspace Central'}</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Standard Delivery Lead Time:</span>
              <span className="font-semibold text-foreground">{item.leadTimeDays} business days</span>
            </div>
          </div>
        </div>
      </div>

      {/* Asset Tracking Table (if applicable) */}
      {item.assetTracking && item.assetUnits && item.assetUnits.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-5 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <Shield className="h-4 w-4 text-brand-600" /> Serialized Asset Units ({item.assetUnits.length})
          </h3>
          <div className="rounded-md border border-border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-xs">Asset Tag</TableHead>
                  <TableHead className="text-xs">Serial Number</TableHead>
                  <TableHead className="text-xs">Status</TableHead>
                  <TableHead className="text-xs">Physical Condition</TableHead>
                  <TableHead className="text-xs text-right">Current Assigned Holder</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {item.assetUnits.map((u) => (
                  <TableRow key={u.tag}>
                    <TableCell className="font-mono font-bold text-xs">{u.tag}</TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {u.serialNumber || 'N/A'}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={`text-[10px] ${
                          u.status === 'AVAILABLE'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : u.status === 'ISSUED'
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : 'bg-rose-50 text-rose-700 border-rose-200'
                        }`}
                      >
                        {u.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">{u.condition}</TableCell>
                    <TableCell className="text-xs text-right font-medium text-foreground">
                      {u.holderName || 'In Bin'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* Movement Ledger Audit Trail */}
      <div className="rounded-xl border border-border bg-card p-5 space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <History className="h-4 w-4 text-brand-600" /> Complete Movement Audit Trail ({itemLedger.length} events)
        </h3>
        <div className="rounded-md border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-xs">Timestamp</TableHead>
                <TableHead className="text-xs">Transaction Type</TableHead>
                <TableHead className="text-xs text-right">Delta</TableHead>
                <TableHead className="text-xs text-right">Balance</TableHead>
                <TableHead className="text-xs">Responsible Actor</TableHead>
                <TableHead className="text-xs">Reference / Remarks</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {itemLedger.map((tx) => (
                <TableRow key={tx.id}>
                  <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                    {formatDateTime(tx.timestamp)}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="font-mono text-[10px]">
                      {tx.type}
                    </Badge>
                  </TableCell>
                  <TableCell
                    className={`text-right font-mono font-bold text-xs ${
                      tx.effect.available > 0
                        ? 'text-emerald-600'
                        : tx.effect.available < 0
                        ? 'text-rose-600'
                        : 'text-muted-foreground'
                    }`}
                  >
                    {tx.effect.available > 0 ? `+${tx.effect.available}` : tx.effect.available}
                  </TableCell>
                  <TableCell className="text-right font-mono font-bold text-xs">
                    {tx.qty}
                  </TableCell>
                  <TableCell className="text-xs font-medium text-foreground">
                    {tx.actor}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground max-w-xs truncate">
                    {tx.note || tx.refId || 'Standard movement'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Modals */}
      <StockAdjustDialog
        open={isAdjustOpen}
        onOpenChange={setIsAdjustOpen}
        item={item}
        defaultAction={adjustAction}
      />

      <QrLabelDialog
        open={isPrintOpen}
        onOpenChange={setIsPrintOpen}
        items={[item]}
        singleItem={item}
      />
    </div>
  );
}
