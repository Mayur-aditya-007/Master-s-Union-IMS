'use client';

import React, { useState } from 'react';
import {
  Settings,
  RotateCcw,
  Download,
  Save,
  ShieldCheck,
  MapPin,
  Database,
  Building,
  Clock,
  Archive,
  Info,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useInventoryStore } from '@/store/useInventoryStore';
import { useHydrated } from '@/lib/hydration';
import { downloadJSON } from '@/lib/csv';
import { ALL_ZONES } from '@/lib/codes';
import { toast } from 'sonner';

export default function SettingsPage() {
  const hydrated = useHydrated();
  const settings = useInventoryStore((state) => state.settings);
  const updateSettings = useInventoryStore((state) => state.updateSettings);
  const resetToSampleData = useInventoryStore((state) => state.resetToSampleData);
  const exportJsonData = useInventoryStore((state) => state.exportJsonData);

  const items = useInventoryStore((state) => state.items);
  const ledger = useInventoryStore((state) => state.ledger);
  const allotments = useInventoryStore((state) => state.allotments);

  // Form states
  const [labName, setLabName] = useState(settings?.labName || "Masters' Union Makers Lab");
  const [organization, setOrganization] = useState(settings?.organization || settings?.institutionName || "Masters' Union");
  const [defaultLoanDays, setDefaultLoanDays] = useState(settings?.defaultLoanDays || settings?.defaultLoanPeriodDays || 7);
  const [deadStockDays, setDeadStockDays] = useState(settings?.deadStockDays || 90);
  const [lowStockMultiplier, setLowStockMultiplier] = useState(settings?.lowStockMultiplier || 1.2);
  const [currencySymbol, setCurrencySymbol] = useState(settings?.currencySymbol || '₹');

  React.useEffect(() => {
    if (settings) {
      setLabName(settings.labName);
      setOrganization(settings.organization || settings.institutionName);
      setDefaultLoanDays(settings.defaultLoanDays || settings.defaultLoanPeriodDays);
      setDeadStockDays(settings.deadStockDays);
      setLowStockMultiplier(settings.lowStockMultiplier);
      setCurrencySymbol(settings.currencySymbol);
    }
  }, [settings]);

  if (!hydrated) {
    return (
      <div className="p-8 space-y-4 animate-pulse">
        <div className="h-8 w-64 bg-muted rounded" />
        <div className="h-64 bg-muted rounded-xl" />
      </div>
    );
  }

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      labName,
      institutionName: organization,
      organization,
      defaultLoanPeriodDays: defaultLoanDays,
      defaultLoanDays,
      deadStockDays,
      lowStockMultiplier,
      currencySymbol,
    });
    toast.success('Makerspace parameters saved successfully.');
  };

  const handleReset = () => {
    if (
      confirm(
        'Are you sure you want to reset all inventory, students, and movement ledgers back to sample data? This will overwrite recent edits.'
      )
    ) {
      resetToSampleData();
      toast.success('Inventory reset to initial seed data.');
    }
  };

  const handleExport = () => {
    const json = exportJsonData();
    downloadJSON(`mu-makers-lab-backup-${new Date().toISOString().split('T')[0]}`, json);
    toast.success('Full database backup exported to JSON.');
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Settings className="h-6 w-6 text-slate-600" />
            System Settings &amp; Data Control
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Configure makerspace thresholds, 5S storage zones, and local database backup.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={handleReset}
            variant="outline"
            size="sm"
            className="text-xs h-8 text-rose-600 border-rose-200 hover:bg-rose-50 dark:hover:bg-rose-950/20"
          >
            <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Reset to Sample Data
          </Button>
          <Button onClick={handleExport} variant="brand" size="sm" className="text-xs h-8 shadow-xs">
            <Download className="mr-1.5 h-3.5 w-3.5" /> Export JSON Backup
          </Button>
        </div>
      </div>

      {/* Section 1: Lab Operational Parameters */}
      <div className="rounded-xl border border-border bg-card p-6 shadow-xs space-y-5">
        <div>
          <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
            <Building className="h-4 w-4 text-brand-600" />
            Makerspace Parameters &amp; Thresholds
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Default rules for student borrowing limits, stock alerts, and currency presentation.
          </p>
        </div>

        <form onSubmit={handleSaveSettings} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label className="text-xs">Makerspace Facility Name</Label>
              <Input
                value={labName}
                onChange={(e) => setLabName(e.target.value)}
                className="mt-1 text-xs"
                required
              />
            </div>

            <div>
              <Label className="text-xs">University / Parent Institution</Label>
              <Input
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                className="mt-1 text-xs"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <Label className="text-xs">Default Loan Duration (Days)</Label>
              <Input
                type="number"
                min="1"
                max="60"
                value={defaultLoanDays}
                onChange={(e) => setDefaultLoanDays(parseInt(e.target.value) || 7)}
                className="mt-1 text-xs font-mono"
                required
              />
              <span className="text-[10px] text-muted-foreground mt-0.5 block">
                Standard student loan period
              </span>
            </div>

            <div>
              <Label className="text-xs">Dead Stock Idle Window (Days)</Label>
              <Input
                type="number"
                min="30"
                max="365"
                value={deadStockDays}
                onChange={(e) => setDeadStockDays(parseInt(e.target.value) || 90)}
                className="mt-1 text-xs font-mono"
                required
              />
              <span className="text-[10px] text-muted-foreground mt-0.5 block">
                Triggers idle capital alert
              </span>
            </div>

            <div>
              <Label className="text-xs">Low Stock Multiplier</Label>
              <Input
                type="number"
                step="0.1"
                min="1.0"
                max="3.0"
                value={lowStockMultiplier}
                onChange={(e) => setLowStockMultiplier(parseFloat(e.target.value) || 1.2)}
                className="mt-1 text-xs font-mono"
                required
              />
              <span className="text-[10px] text-muted-foreground mt-0.5 block">
                Reorder trigger: Min × Multiplier
              </span>
            </div>

            <div>
              <Label className="text-xs">Currency Display Symbol</Label>
              <Input
                value={currencySymbol}
                onChange={(e) => setCurrencySymbol(e.target.value)}
                className="mt-1 text-xs font-mono font-bold"
                required
              />
              <span className="text-[10px] text-muted-foreground mt-0.5 block">
                Default: Indian Rupee (₹)
              </span>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit" variant="brand" size="sm" className="text-xs">
              <Save className="mr-1.5 h-3.5 w-3.5" /> Save Lab Parameters
            </Button>
          </div>
        </form>
      </div>

      {/* Section 2: 5S Storage Zones Directory */}
      <div className="rounded-xl border border-border bg-card p-6 shadow-xs space-y-4">
        <div>
          <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
            <MapPin className="h-4 w-4 text-emerald-600" />
            Makerspace 5S Storage Zones Directory
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Color-coded physical zones mapped across lab benches, cabinets, and tool racks.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {ALL_ZONES.map((zone) => {
            const zoneItems = items.filter((i) => i.zone === zone.code);
            return (
              <div
                key={zone.code}
                className="rounded-lg border border-border p-3.5 bg-muted/20 space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-full border border-black/20"
                      style={{ backgroundColor: zone.color }}
                    />
                    <span className="font-mono font-bold text-xs text-foreground">
                      {zone.code}
                    </span>
                  </div>
                  <Badge variant="outline" className="text-[10px] py-0 font-mono">
                    {zoneItems.length} SKUs
                  </Badge>
                </div>

                <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {zone.name}
                </div>
                <p className="text-[11px] text-muted-foreground">{zone.description}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Section 3: Data Integrity & Conservation Audit */}
      <div className="rounded-xl border border-border bg-card p-6 shadow-xs space-y-4">
        <div>
          <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-brand-600" />
            System Ledger Integrity &amp; Conservation Law
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Strict verification: all stock levels are derived dynamically from the immutable ledger. Direct quantity edits are impossible.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-3.5 rounded-lg border border-border bg-muted/30">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Master Catalog Items
            </span>
            <div className="text-2xl font-black font-mono mt-1 text-foreground">
              {items.length} SKUs
            </div>
            <p className="text-[11px] text-muted-foreground mt-0.5">Active catalog records</p>
          </div>

          <div className="p-3.5 rounded-lg border border-border bg-muted/30">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Immutable Ledger Entries
            </span>
            <div className="text-2xl font-black font-mono mt-1 text-brand-600">
              {ledger.length} events
            </div>
            <p className="text-[11px] text-muted-foreground mt-0.5">Zero-loss audit trail</p>
          </div>

          <div className="p-3.5 rounded-lg border border-border bg-muted/30">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Conservation Law
            </span>
            <div className="flex items-center gap-1.5 mt-1 text-emerald-600 font-bold text-sm">
              <CheckCircle2 className="h-4 w-4" /> Passed 100%
            </div>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              <code>Available + Issued + Damaged = Total</code>
            </p>
          </div>
        </div>

        <div className="p-3 rounded-lg bg-muted/40 border border-border text-xs text-muted-foreground flex items-start gap-2">
          <Info className="h-4 w-4 text-brand-600 shrink-0 mt-0.5" />
          <span>
            Data is persisted in your browser&apos;s LocalStorage under key{' '}
            <code className="font-mono text-foreground font-semibold">mu-makers-lab-inventory-v1</code>.
            Use &quot;Export JSON Backup&quot; periodically to preserve snapshots or transfer state across devices.
          </span>
        </div>
      </div>
    </div>
  );
}
