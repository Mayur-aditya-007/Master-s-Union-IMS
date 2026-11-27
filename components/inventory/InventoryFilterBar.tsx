'use client';

import React from 'react';
import { Search, X, Filter, SlidersHorizontal, RotateCcw } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ALL_ZONES, ALL_CATEGORIES } from '@/lib/codes';
import { ItemKind } from '@/types';

interface InventoryFilterBarProps {
  kind: 'ALL' | ItemKind;
  onKindChange: (kind: 'ALL' | ItemKind) => void;
  search: string;
  onSearchChange: (search: string) => void;
  category: string;
  onCategoryChange: (cat: string) => void;
  zone: string;
  onZoneChange: (zone: string) => void;
  status: string;
  onStatusChange: (status: string) => void;
  onReset: () => void;
  totalFiltered: number;
  totalItems: number;
}

export function InventoryFilterBar({
  kind,
  onKindChange,
  search,
  onSearchChange,
  category,
  onCategoryChange,
  zone,
  onZoneChange,
  status,
  onStatusChange,
  onReset,
  totalFiltered,
  totalItems,
}: InventoryFilterBarProps) {
  const isFiltered = search !== '' || category !== 'ALL' || zone !== 'ALL' || status !== 'ALL' || kind !== 'ALL';

  return (
    <div className="space-y-3">
      {/* Top row: Kind segmented buttons + Search input + Reset */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Kind Segments */}
        <div className="inline-flex items-center rounded-lg border border-border bg-muted/40 p-1 text-xs font-medium">
          <button
            onClick={() => onKindChange('ALL')}
            className={`px-3 py-1 rounded-md transition-all ${
              kind === 'ALL'
                ? 'bg-background text-foreground shadow-xs font-semibold'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            All Items
          </button>
          <button
            onClick={() => onKindChange('component')}
            className={`px-3 py-1 rounded-md transition-all ${
              kind === 'component'
                ? 'bg-background text-foreground shadow-xs font-semibold'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Components (Returnable)
          </button>
          <button
            onClick={() => onKindChange('consumable')}
            className={`px-3 py-1 rounded-md transition-all ${
              kind === 'consumable'
                ? 'bg-background text-foreground shadow-xs font-semibold'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Consumables (Non-Return)
          </button>
        </div>

        {/* Search Input */}
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search code, name, bin, tags..."
            className="pl-8 pr-8 h-9 text-xs sm:text-sm bg-background"
          />
          {search && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Bottom row: Category, Zone, Status select dropdowns + Reset button */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        {/* Category selector */}
        <div className="w-44">
          <Select value={category} onValueChange={onCategoryChange}>
            <SelectTrigger className="h-8 text-xs bg-background">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Categories</SelectItem>
              {ALL_CATEGORIES.map((c) => (
                <SelectItem key={c.code} value={c.code}>
                  {c.code} - {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Zone selector */}
        <div className="w-36">
          <Select value={zone} onValueChange={onZoneChange}>
            <SelectTrigger className="h-8 text-xs bg-background">
              <SelectValue placeholder="All Zones" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Zones (A-H)</SelectItem>
              {ALL_ZONES.map((z) => (
                <SelectItem key={z.code} value={z.code}>
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: z.color }} />
                    <span>{z.code}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Status selector */}
        <div className="w-36">
          <Select value={status} onValueChange={onStatusChange}>
            <SelectTrigger className="h-8 text-xs bg-background">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Status</SelectItem>
              <SelectItem value="HEALTHY">In Stock (Healthy)</SelectItem>
              <SelectItem value="LOW">Low Stock</SelectItem>
              <SelectItem value="REORDER">Reorder Required</SelectItem>
              <SelectItem value="OUT_OF_STOCK">Out of Stock</SelectItem>
              <SelectItem value="SLOW_MOVING">Dead / Slow (&gt;90d)</SelectItem>
              <SelectItem value="FAULTY">Under Repair / Faulty</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Reset filters */}
        {isFiltered && (
          <Button
            onClick={onReset}
            variant="ghost"
            size="sm"
            className="h-8 text-xs px-2 text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="mr-1 h-3 w-3" />
            Reset filters
          </Button>
        )}

        {/* Match counter */}
        <div className="ml-auto text-xs text-muted-foreground font-medium">
          Showing <span className="font-semibold text-foreground">{totalFiltered}</span> of{' '}
          <span className="font-semibold text-foreground">{totalItems}</span> items
        </div>
      </div>
    </div>
  );
}
