'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  ColumnDef,
  flexRender,
  SortingState,
} from '@tanstack/react-table';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowUpDown,
  MoreHorizontal,
  Printer,
  Sliders,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Eye,
  AlertCircle,
  Package,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Item, DerivedStock, ItemStatus } from '@/types';
import { ZONE_MAP } from '@/lib/codes';
import { formatINR, formatRelativeTime } from '@/lib/format';
import { getItemStatusBadge } from '@/lib/status';

export interface ItemTableRow {
  item: Item;
  derived: DerivedStock;
}

interface ItemTableProps {
  data: ItemTableRow[];
  onSelectItem: (item: Item) => void;
  onOpenAdjust: (item: Item) => void;
  onOpenPrint: (item: Item) => void;
}

export function ItemTable({
  data,
  onSelectItem,
  onOpenAdjust,
  onOpenPrint,
}: ItemTableProps) {
  const [sorting, setSorting] = useState<SortingState>([
    { id: 'code', desc: false },
  ]);
  const [pageSize, setPageSize] = useState<number>(25);

  const columns = useMemo<ColumnDef<ItemTableRow>[]>(
    () => [
      {
        accessorFn: (row) => row.item.code,
        id: 'code',
        header: ({ column }) => (
          <button
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className="flex items-center gap-1 hover:text-foreground font-semibold"
          >
            Code
            <ArrowUpDown className="h-3 w-3" />
          </button>
        ),
        cell: ({ row }) => {
          const item = row.original.item;
          return (
            <div className="flex items-center gap-2.5">
              <div className="hidden sm:flex h-8 w-8 items-center justify-center rounded border border-border bg-white p-0.5 shrink-0">
                <QRCodeSVG value={`https://mu-makers-lab.edu/inventory/${item.code}`} size={26} />
              </div>
              <button
                onClick={() => onSelectItem(item)}
                className="font-mono font-bold text-xs text-brand-600 dark:text-brand-400 hover:underline text-left"
              >
                {item.code}
              </button>
            </div>
          );
        },
      },
      {
        accessorFn: (row) => row.item.name,
        id: 'name',
        header: ({ column }) => (
          <button
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className="flex items-center gap-1 hover:text-foreground font-semibold"
          >
            Item Name & Specs
            <ArrowUpDown className="h-3 w-3" />
          </button>
        ),
        cell: ({ row }) => {
          const item = row.original.item;
          return (
            <div
              className="cursor-pointer max-w-[240px] lg:max-w-xs"
              onClick={() => onSelectItem(item)}
            >
              <div className="font-semibold text-xs text-slate-900 dark:text-slate-100 truncate hover:text-brand-600 transition-colors">
                {item.name}
              </div>
              <div className="text-[11px] text-muted-foreground truncate">
                {item.description || item.category}
              </div>
            </div>
          );
        },
      },
      {
        accessorFn: (row) => row.item.category,
        id: 'category',
        header: 'Category',
        cell: ({ row }) => {
          const item = row.original.item;
          return (
            <Badge variant="outline" className="font-mono text-[10px] py-0">
              {item.category}
            </Badge>
          );
        },
      },
      {
        accessorFn: (row) => `${row.item.zone}-${row.item.bin}`,
        id: 'location',
        header: 'Location',
        cell: ({ row }) => {
          const item = row.original.item;
          const zoneMeta = ZONE_MAP[item.zone];
          return (
            <div className="flex items-center gap-1.5 text-xs whitespace-nowrap">
              <span
                className="h-2 w-2 rounded-full shrink-0"
                style={{ backgroundColor: zoneMeta?.color || '#64748B' }}
              />
              <span className="font-medium text-slate-800 dark:text-slate-200">
                {item.zone}
              </span>
              <span className="text-muted-foreground font-mono text-[11px]">
                {item.bin}
              </span>
            </div>
          );
        },
      },
      {
        accessorFn: (row) => row.derived.available,
        id: 'stock',
        header: ({ column }) => (
          <button
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className="flex items-center gap-1 hover:text-foreground font-semibold"
          >
            Stock Level
            <ArrowUpDown className="h-3 w-3" />
          </button>
        ),
        cell: ({ row }) => {
          const derived = row.original.derived;
          const item = row.original.item;
          const pct = Math.min(100, Math.round((derived.available / Math.max(1, item.maxStock)) * 100));
          const isCritical = derived.available <= item.minStock;

          return (
            <div className="w-28 space-y-1">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className={`font-bold ${isCritical ? 'text-amber-600 dark:text-amber-400' : 'text-foreground'}`}>
                  {derived.available}
                </span>
                <span className="text-muted-foreground text-[10px]">/ {derived.total} {item.unit}</span>
              </div>
              <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    derived.available === 0
                      ? 'bg-rose-500'
                      : isCritical
                      ? 'bg-amber-500'
                      : 'bg-emerald-500'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        },
      },
      {
        accessorFn: (row) => row.item.unitCost,
        id: 'cost',
        header: ({ column }) => (
          <button
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className="flex items-center gap-1 hover:text-foreground font-semibold ml-auto"
          >
            Unit Cost
            <ArrowUpDown className="h-3 w-3" />
          </button>
        ),
        cell: ({ row }) => (
          <div className="text-right font-mono text-xs font-medium">
            {formatINR(row.original.item.unitCost)}
          </div>
        ),
      },
      {
        accessorFn: (row) => row.derived.status,
        id: 'status',
        header: 'Status',
        cell: ({ row }) => {
          const meta = getItemStatusBadge(row.original.derived.status);
          return (
            <Badge variant="outline" className={`text-[10px] py-0.5 whitespace-nowrap ${meta.color}`}>
              {meta.label}
            </Badge>
          );
        },
      },
      {
        accessorFn: (row) => row.derived.lastMovementDate,
        id: 'lastActivity',
        header: 'Last Movement',
        cell: ({ row }) => (
          <span className="text-[11px] text-muted-foreground whitespace-nowrap">
            {formatRelativeTime(row.original.derived.lastMovementDate || new Date().toISOString())}
          </span>
        ),
      },
      {
        id: 'actions',
        header: '',
        cell: ({ row }) => {
          const item = row.original.item;
          return (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-7 w-7 p-0 ml-auto">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44 text-xs">
                <DropdownMenuItem onClick={() => onSelectItem(item)}>
                  <Eye className="mr-2 h-3.5 w-3.5" /> View Details
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onOpenPrint(item)}>
                  <Printer className="mr-2 h-3.5 w-3.5" /> Print QR Label
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onOpenAdjust(item)}>
                  <Sliders className="mr-2 h-3.5 w-3.5" /> Adjust Stock
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href={`/inventory/${item.code}`}>
                    <ExternalLink className="mr-2 h-3.5 w-3.5" /> Open Landing URL
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          );
        },
      },
    ],
    [onSelectItem, onOpenAdjust, onOpenPrint]
  );

  const table = useReactTable({
    data,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: { pageSize: 25 },
    },
  });

  return (
    <div className="space-y-3">
      {/* Table Container */}
      <div className="rounded-lg border border-border bg-card shadow-xs overflow-hidden">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-40 text-center">
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <Package className="h-8 w-8 text-muted-foreground/60" />
                    <p className="text-sm font-semibold text-foreground">No matching inventory items</p>
                    <p className="text-xs text-muted-foreground">
                      Try clearing search terms or adjusting the category and zone filters.
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  className="hover:bg-muted/40 transition-colors cursor-default"
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination Footer */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground px-1">
        <div className="flex items-center gap-2">
          <span>Show:</span>
          <select
            value={table.getState().pagination.pageSize}
            onChange={(e) => table.setPageSize(Number(e.target.value))}
            className="h-7 rounded border border-input bg-background px-2 text-xs"
          >
            {[10, 25, 50, 100].map((size) => (
              <option key={size} value={size}>
                {size} per page
              </option>
            ))}
          </select>
          <span>
            Showing {table.getRowModel().rows.length} of {data.length} total items
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            className="h-7 px-2 text-xs"
          >
            <ChevronLeft className="h-3.5 w-3.5 mr-0.5" /> Previous
          </Button>

          <span className="px-2 font-mono">
            Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount() || 1}
          </span>

          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            className="h-7 px-2 text-xs"
          >
            Next <ChevronRight className="h-3.5 w-3.5 ml-0.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
