import { Item, ItemStatusResult, PrimaryStatusBadge, PurchaseOrder } from '@/types';
import { getDaysAgo } from './format';

interface StockSummary {
  available: number;
  issued: number;
  damaged: number;
  total: number;
  lastMovementDate?: string;
}

/**
 * Computes item status strictly according to the specified priority order:
 * 1. ⛔ Out of stock: available = 0
 * 2. 🔴 Reorder: available <= minStock (unless on order)
 * 3. 🟡 Low: available <= lowStockMultiplier * minStock (unless on order)
 * 4. 🔵 On order: open PO exists for this item (suppresses repeated reorder alerts)
 * 5. ⚪ Slow / Dead: no movement in N days (default 90) & not keepExempt
 * 6. 🟢 Healthy: stock is above low threshold
 *
 * Secondary badge:
 * 🟣 Faulty units present (if damaged > 0, with unit count)
 */
export function computeItemStatus(
  item: Item,
  stock: StockSummary,
  openPurchaseOrders: PurchaseOrder[],
  deadStockDays: number = 90,
  lowStockMultiplier: number = 1.5
): ItemStatusResult {
  const daysIdle = getDaysAgo(stock.lastMovementDate);
  const isDeadStock = daysIdle >= deadStockDays && !item.keepExempt && stock.total > 0;

  // Check if item is included in any open purchase order
  const isOnOrder = openPurchaseOrders.some(
    (po) => po.status === 'OPEN' && po.items.some((poi) => poi.itemCode === item.code)
  );

  let primary: PrimaryStatusBadge = 'HEALTHY';
  let label = 'Healthy';
  let description = 'Stock level is optimal';

  if (stock.available === 0) {
    if (isOnOrder) {
      primary = 'ON_ORDER';
      label = 'On Order';
      description = 'Stock depleted; PO open with supplier';
    } else {
      primary = 'OUT_OF_STOCK';
      label = 'Out of Stock';
      description = 'Zero units available in lab';
    }
  } else if (stock.available <= item.minStock) {
    if (isOnOrder) {
      primary = 'ON_ORDER';
      label = 'On Order';
      description = 'At/below min stock; PO placed';
    } else {
      primary = 'REORDER';
      label = 'Reorder Now';
      description = `Available (${stock.available}) is at or below minimum threshold (${item.minStock})`;
    }
  } else if (stock.available <= item.minStock * lowStockMultiplier) {
    if (isOnOrder) {
      primary = 'ON_ORDER';
      label = 'On Order';
      description = 'Low stock; PO currently open';
    } else {
      primary = 'LOW';
      label = 'Low Stock';
      description = `Approaching reorder point (${stock.available} / ${Math.round(item.minStock * lowStockMultiplier)} buffer)`;
    }
  } else if (isOnOrder) {
    primary = 'ON_ORDER';
    label = 'On Order';
    description = 'Replenishment order open with supplier';
  } else if (isDeadStock) {
    primary = 'SLOW_DEAD';
    label = 'Slow / Dead';
    description = `No transaction movement recorded in ${daysIdle} days`;
  } else {
    primary = 'HEALTHY';
    label = 'Healthy';
    description = 'Normal operating stock level';
  }

  const secondary = stock.damaged > 0 ? ('FAULTY' as const) : undefined;

  return {
    primary,
    secondary,
    faultyCount: stock.damaged,
    isOnOrder,
    isDeadStock,
    daysIdle,
    label,
    description,
  };
}

/**
 * Returns UI styling classes and visual indicators for primary badge
 */
export function getStatusBadgeStyle(primary: PrimaryStatusBadge): {
  bg: string;
  text: string;
  border: string;
  dotColor: string;
  emoji: string;
} {
  switch (primary) {
    case 'OUT_OF_STOCK':
      return {
        bg: 'bg-rose-500/10 dark:bg-rose-500/20',
        text: 'text-rose-700 dark:text-rose-400',
        border: 'border-rose-500/30',
        dotColor: 'bg-rose-500',
        emoji: '⛔',
      };
    case 'REORDER':
      return {
        bg: 'bg-amber-500/10 dark:bg-amber-500/20',
        text: 'text-amber-700 dark:text-amber-400',
        border: 'border-amber-500/30',
        dotColor: 'bg-amber-500',
        emoji: '🔴',
      };
    case 'LOW':
      return {
        bg: 'bg-yellow-500/10 dark:bg-yellow-500/20',
        text: 'text-yellow-800 dark:text-yellow-400',
        border: 'border-yellow-500/30',
        dotColor: 'bg-yellow-500',
        emoji: '🟡',
      };
    case 'ON_ORDER':
      return {
        bg: 'bg-blue-500/10 dark:bg-blue-500/20',
        text: 'text-blue-700 dark:text-blue-400',
        border: 'border-blue-500/30',
        dotColor: 'bg-blue-500',
        emoji: '🔵',
      };
    case 'SLOW_DEAD':
      return {
        bg: 'bg-slate-500/10 dark:bg-slate-500/20',
        text: 'text-slate-700 dark:text-slate-400',
        border: 'border-slate-500/30',
        dotColor: 'bg-slate-400',
        emoji: '⚪',
      };
    case 'HEALTHY':
    default:
      return {
        bg: 'bg-emerald-500/10 dark:bg-emerald-500/20',
        text: 'text-emerald-700 dark:text-emerald-400',
        border: 'border-emerald-500/30',
        dotColor: 'bg-emerald-500',
        emoji: '🟢',
      };
  }
}

/**
 * Convenience helper returning status badge label and color styles
 */
export function getItemStatusBadge(status: any): {
  label: string;
  color: string;
  variant: 'default' | 'secondary' | 'destructive' | 'outline';
} {
  if (!status) {
    return { label: 'In Stock', color: 'text-emerald-700 bg-emerald-50 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300', variant: 'outline' };
  }
  const primary = typeof status === 'string' ? status : status.primary;
  switch (primary) {
    case 'OUT_OF_STOCK':
      return { label: 'Out of Stock', color: 'text-rose-700 bg-rose-50 border-rose-300 dark:bg-rose-950/40 dark:text-rose-300', variant: 'destructive' };
    case 'REORDER':
      return { label: 'Reorder Now', color: 'text-amber-800 bg-amber-50 border-amber-300 dark:bg-amber-950/40 dark:text-amber-300', variant: 'outline' };
    case 'LOW':
      return { label: 'Low Stock', color: 'text-yellow-800 bg-yellow-50 border-yellow-300 dark:bg-yellow-950/40 dark:text-yellow-300', variant: 'outline' };
    case 'ON_ORDER':
      return { label: 'On Order', color: 'text-blue-700 bg-blue-50 border-blue-300 dark:bg-blue-950/40 dark:text-blue-300', variant: 'outline' };
    case 'SLOW_DEAD':
    case 'SLOW_MOVING':
      return { label: 'Slow / Dead', color: 'text-slate-700 bg-slate-100 border-slate-300 dark:bg-slate-800 dark:text-slate-300', variant: 'outline' };
    case 'FAULTY':
      return { label: 'Faulty Units', color: 'text-purple-700 bg-purple-50 border-purple-300 dark:bg-purple-950/40 dark:text-purple-300', variant: 'outline' };
    case 'HEALTHY':
    default:
      return { label: 'In Stock', color: 'text-emerald-700 bg-emerald-50 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300', variant: 'outline' };
  }
}
