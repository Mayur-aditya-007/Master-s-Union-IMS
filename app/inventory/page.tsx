'use client';

import React, { useState, useMemo } from 'react';
import {
  Layers,
  Plus,
  Printer,
  Download,
  Archive,
  Wrench,
  SlidersHorizontal,
  Package,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { KpiCards } from '@/components/inventory/KpiCards';
import { InventoryFilterBar } from '@/components/inventory/InventoryFilterBar';
import { ItemTable, ItemTableRow } from '@/components/inventory/ItemTable';
import { ItemDrawer } from '@/components/inventory/ItemDrawer';
import { ItemFormDialog } from '@/components/inventory/ItemFormDialog';
import { StockAdjustDialog } from '@/components/inventory/StockAdjustDialog';
import { QrLabelDialog } from '@/components/inventory/QrLabelDialog';
import { DeadStockPanel } from '@/components/inventory/DeadStockPanel';
import { FaultyTable } from '@/components/inventory/FaultyTable';
import { useInventoryStore } from '@/store/useInventoryStore';
import { useHydrated } from '@/lib/hydration';
import { downloadCSV, exportItemsToCSV } from '@/lib/csv';
import { Item, ItemKind } from '@/types';
import { toast } from 'sonner';

export default function InventoryPage() {
  const hydrated = useHydrated();
  const items = useInventoryStore((state) => state.items);
  const getItemDerived = useInventoryStore((state) => state.getItemDerived);

  // Active view tab: catalog | deadstock | faulty
  const [activeTab, setActiveTab] = useState<string>('catalog');

  // Filters state
  const [kindFilter, setKindFilter] = useState<'ALL' | ItemKind>('ALL');
  const [searchFilter, setSearchFilter] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [zoneFilter, setZoneFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Modal / Drawer states
  const [drawerItem, setDrawerItem] = useState<Item | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);

  const [formItem, setFormItem] = useState<Item | null>(null);
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);

  const [adjustItem, setAdjustItem] = useState<Item | null>(null);
  const [isAdjustOpen, setIsAdjustOpen] = useState<boolean>(false);

  const [printSingleItem, setPrintSingleItem] = useState<Item | null>(null);
  const [isPrintOpen, setIsPrintOpen] = useState<boolean>(false);

  // Pre-compute derived stock and filter items
  const tableRows: ItemTableRow[] = useMemo(() => {
    if (!hydrated) return [];

    return items
      .map((item) => {
        const derived = getItemDerived(item.code);
        if (!derived) return null;
        return { item, derived };
      })
      .filter((row): row is ItemTableRow => row !== null)
      .filter((row) => {
        // Filter by Kind
        if (kindFilter !== 'ALL' && row.item.kind !== kindFilter) return false;

        // Filter by Category
        if (categoryFilter !== 'ALL' && row.item.category !== categoryFilter) return false;

        // Filter by Zone
        if (zoneFilter !== 'ALL' && row.item.zone !== zoneFilter) return false;

        // Filter by Status
        if (statusFilter !== 'ALL' && row.derived.status.primary !== statusFilter) return false;

        // Filter by Search (code, name, bin, tags)
        if (searchFilter.trim()) {
          const q = searchFilter.toLowerCase();
          const matchCode = row.item.code.toLowerCase().includes(q);
          const matchName = row.item.name.toLowerCase().includes(q);
          const matchBin = row.item.bin.toLowerCase().includes(q);
          const matchTags = row.item.tags?.some((t) => t.toLowerCase().includes(q));
          if (!matchCode && !matchName && !matchBin && !matchTags) return false;
        }

        return true;
      });
  }, [items, getItemDerived, hydrated, kindFilter, categoryFilter, zoneFilter, statusFilter, searchFilter]);

  const handleResetFilters = () => {
    setKindFilter('ALL');
    setSearchFilter('');
    setCategoryFilter('ALL');
    setZoneFilter('ALL');
    setStatusFilter('ALL');
  };

  const handleExportCSV = () => {
    const csv = exportItemsToCSV(items, getItemDerived);
    downloadCSV(`mu-makers-lab-inventory-${new Date().toISOString().split('T')[0]}`, csv);
    toast.success(`Exported ${items.length} inventory items to CSV.`);
  };

  const handleOpenDrawer = (item: Item) => {
    setDrawerItem(item);
    setIsDrawerOpen(true);
  };

  const handleOpenAdjust = (item: Item) => {
    setAdjustItem(item);
    setIsAdjustOpen(true);
  };

  const handleOpenPrint = (item: Item) => {
    setPrintSingleItem(item);
    setIsPrintOpen(true);
  };

  const handleBulkPrint = () => {
    setPrintSingleItem(null);
    setIsPrintOpen(true);
  };

  const handleEditItem = (item: Item) => {
    setIsDrawerOpen(false);
    setFormItem(item);
    setIsFormOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Top Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Layers className="h-6 w-6 text-brand-600" />
            Inventory Catalog & Bins
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Real-time ledger stock, bin locations, and component allotment statuses.
          </p>
        </div>

        {/* Global Action Buttons */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Button
            onClick={handleExportCSV}
            variant="outline"
            size="sm"
            className="text-xs h-9 flex-1 sm:flex-initial"
          >
            <Download className="mr-1.5 h-3.5 w-3.5" /> Export CSV
          </Button>
          <Button
            onClick={handleBulkPrint}
            variant="outline"
            size="sm"
            className="text-xs h-9 flex-1 sm:flex-initial"
          >
            <Printer className="mr-1.5 h-3.5 w-3.5" /> Print QR Labels
          </Button>
          <Button
            onClick={() => {
              setFormItem(null);
              setIsFormOpen(true);
            }}
            variant="brand"
            size="sm"
            className="text-xs h-9 flex-1 sm:flex-initial shadow-xs"
          >
            <Plus className="mr-1.5 h-3.5 w-3.5" /> Add SKU
          </Button>
        </div>
      </div>

      {/* KPI Cards Row */}
      <KpiCards
        onSelectTab={(tab) => setActiveTab(tab)}
        onFilterStatus={(status) => setStatusFilter(status)}
      />

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <div className="flex items-center justify-between border-b pb-2">
          <TabsList className="bg-muted/60 p-1">
            <TabsTrigger value="catalog" className="text-xs gap-1.5">
              <Package className="h-3.5 w-3.5" />
              Full Catalog ({items.length})
            </TabsTrigger>
            <TabsTrigger value="deadstock" className="text-xs gap-1.5">
              <Archive className="h-3.5 w-3.5" />
              Dead Stock (&gt;90d)
            </TabsTrigger>
            <TabsTrigger value="faulty" className="text-xs gap-1.5">
              <Wrench className="h-3.5 w-3.5" />
              Faulty Equipment
            </TabsTrigger>
          </TabsList>
        </div>

        {/* TAB 1: Main Catalog */}
        <TabsContent value="catalog" className="space-y-4 m-0">
          <InventoryFilterBar
            kind={kindFilter}
            onKindChange={setKindFilter}
            search={searchFilter}
            onSearchChange={setSearchFilter}
            category={categoryFilter}
            onCategoryChange={setCategoryFilter}
            zone={zoneFilter}
            onZoneChange={setZoneFilter}
            status={statusFilter}
            onStatusChange={setStatusFilter}
            onReset={handleResetFilters}
            totalFiltered={tableRows.length}
            totalItems={items.length}
          />

          <ItemTable
            data={tableRows}
            onSelectItem={handleOpenDrawer}
            onOpenAdjust={handleOpenAdjust}
            onOpenPrint={handleOpenPrint}
          />
        </TabsContent>

        {/* TAB 2: Dead Stock Panel */}
        <TabsContent value="deadstock" className="m-0">
          <DeadStockPanel
            onSelectItem={(code) => {
              const itm = items.find((i) => i.code === code);
              if (itm) handleOpenDrawer(itm);
            }}
          />
        </TabsContent>

        {/* TAB 3: Faulty Register */}
        <TabsContent value="faulty" className="m-0">
          <FaultyTable
            onSelectItem={(code) => {
              const itm = items.find((i) => i.code === code);
              if (itm) handleOpenDrawer(itm);
            }}
            onOpenRepair={(code) => {
              const itm = items.find((i) => i.code === code);
              if (itm) handleOpenAdjust(itm);
            }}
          />
        </TabsContent>
      </Tabs>

      {/* Slide-over Item Drawer */}
      <ItemDrawer
        open={isDrawerOpen}
        onOpenChange={setIsDrawerOpen}
        item={drawerItem}
        onOpenAdjust={handleOpenAdjust}
        onOpenPrint={handleOpenPrint}
        onEditItem={handleEditItem}
      />

      {/* Add / Edit SKU Modal */}
      <ItemFormDialog
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        editItem={formItem}
      />

      {/* Adjust Stock / Movements Modal */}
      <StockAdjustDialog
        open={isAdjustOpen}
        onOpenChange={setIsAdjustOpen}
        item={adjustItem}
      />

      {/* Print QR Labels Modal */}
      <QrLabelDialog
        open={isPrintOpen}
        onOpenChange={setIsPrintOpen}
        items={tableRows.map((r) => r.item)}
        singleItem={printSingleItem}
      />
    </div>
  );
}
