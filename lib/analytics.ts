import { Item, LedgerEntry, PurchaseOrder, LabSettings, DerivedStock } from '@/types';
import { computeAvgDailyConsumption, computeItemStock } from './stock';
import { getDaysAgo } from './format';
import { getCategory } from './codes';

export interface SmartSuggestion {
  id: string;
  type: 'INCREASE_MIN' | 'DECREASE_REORDER' | 'DEAD_STOCK_REVIEW' | 'CRITICAL_REORDER' | 'REORDER_URGENT' | 'DEAD_STOCK';
  itemCode: string;
  itemName: string;
  title: string;
  message: string;
  impact: string; // e.g. "Prevent stockout", "Unlock ₹12,500 capital"
  severity: 'info' | 'warning' | 'critical';
  actionLabel?: string;
}

export interface ReplenishmentItem {
  item: Item;
  available: number;
  minStock: number;
  maxStock: number;
  pendingOrderedQty: number;
  suggestedQty: number;
  unitCost: number;
  totalEstCost: number;
  supplier: string;
  leadTimeDays: number;
  reason: string;
}

export interface CategoryValueChartPoint {
  categoryCode: string;
  categoryName: string;
  kind: 'component' | 'consumable';
  skuCount: number;
  totalValue: number;
}

export interface DailyUsageTrendPoint {
  date: string; // YYYY-MM-DD
  displayDate: string; // "24 Nov"
  consumedCount: number;
  issuedCount: number;
  returnedCount: number;
}

/**
 * Calculates top fastest-moving items over the past 30 days
 */
export function getFastestMovingItems(
  items: Item[],
  ledger: LedgerEntry[],
  limit: number = 10
): Array<{ item: Item; totalConsumed: number; avgDaily: number; daysOfStock: number; available: number }> {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const usageMap = new Map<string, number>();

  for (const entry of ledger) {
    if (
      (entry.type === 'CONSUME' || entry.type === 'ISSUE') &&
      new Date(entry.timestamp) >= thirtyDaysAgo
    ) {
      const cur = usageMap.get(entry.itemCode) || 0;
      usageMap.set(entry.itemCode, cur + entry.qty);
    }
  }

  const result = items
    .map((item) => {
      const totalConsumed = usageMap.get(item.code) || 0;
      const avgDaily = Number((totalConsumed / 30).toFixed(2));
      const stock = computeItemStock(item.code, ledger);
      const daysOfStock = avgDaily > 0 ? Math.round(stock.available / avgDaily) : 999;
      return {
        item,
        totalConsumed,
        avgDaily,
        daysOfStock,
        available: stock.available,
      };
    })
    .filter((r) => r.totalConsumed > 0)
    .sort((a, b) => b.totalConsumed - a.totalConsumed)
    .slice(0, limit);

  return result;
}

/**
 * Identifies dead / slow items idle for > N days (default 90)
 */
export function getDeadStockItems(
  items: Item[],
  ledger: LedgerEntry[],
  deadStockDays: number = 90
): Array<{
  item: Item;
  stock: ReturnType<typeof computeItemStock>;
  daysIdle: number;
  lockedCapital: number;
  suggestedAction: 'Stop reordering' | 'Use in workshop' | 'Liquidate / Repurpose';
}> {
  return items
    .map((item) => {
      const stock = computeItemStock(item.code, ledger);
      const daysIdle = getDaysAgo(stock.lastMovementDate);
      const lockedCapital = stock.total * (item.unitCost || 0);

      let suggestedAction: 'Stop reordering' | 'Use in workshop' | 'Liquidate / Repurpose' =
        'Stop reordering';

      if (item.kind === 'consumable') {
        suggestedAction = 'Use in workshop';
      } else if (daysIdle > 180) {
        suggestedAction = 'Liquidate / Repurpose';
      }

      return {
        item,
        stock,
        daysIdle,
        lockedCapital,
        suggestedAction,
      };
    })
    .filter(
      (r) =>
        r.daysIdle >= deadStockDays &&
        r.stock.total > 0 &&
        !r.item.keepExempt
    )
    .sort((a, b) => b.lockedCapital - a.lockedCapital);
}

/**
 * Generates automated replenishment recommendations
 * Formula: suggested = maxStock - available - pendingOrders (floor at 0, respect reorderQty if set)
 */
export function getReplenishmentList(
  items: Item[],
  ledger: LedgerEntry[],
  purchaseOrders: PurchaseOrder[]
): ReplenishmentItem[] {
  const openPos = purchaseOrders.filter((po) => po.status === 'OPEN');
  const list: ReplenishmentItem[] = [];

  for (const item of items) {
    if (!item.active) continue;

    const stock = computeItemStock(item.code, ledger);

    // Calculate currently pending on-order units for this item
    let pendingOrderedQty = 0;
    for (const po of openPos) {
      for (const poi of po.items) {
        if (poi.itemCode === item.code) {
          pendingOrderedQty += poi.qty;
        }
      }
    }

    // Item requires replenishment if available + on order <= minStock
    const effectiveStock = stock.available + pendingOrderedQty;
    if (effectiveStock <= item.minStock) {
      let suggested = item.maxStock - stock.available - pendingOrderedQty;

      if (item.reorderQty && item.reorderQty > 0) {
        // Multiples of reorderQty if specified
        suggested = Math.max(item.reorderQty, suggested);
      }

      suggested = Math.max(0, suggested);

      if (suggested > 0) {
        const totalEstCost = suggested * (item.unitCost || 0);
        const reason =
          stock.available === 0
            ? 'Out of Stock'
            : `Available (${stock.available}) ≤ Min (${item.minStock})`;

        list.push({
          item,
          available: stock.available,
          minStock: item.minStock,
          maxStock: item.maxStock,
          pendingOrderedQty,
          suggestedQty: suggested,
          unitCost: item.unitCost || 0,
          totalEstCost,
          supplier: item.supplier,
          leadTimeDays: item.leadTimeDays,
          reason,
        });
      }
    }
  }

  return list.sort((a, b) => b.totalEstCost - a.totalEstCost);
}

/**
 * Generates AI-like rule-based smart inventory optimization suggestions
 */
export function generateSmartSuggestions(
  items: Item[],
  ledger: LedgerEntry[],
  settings?: any
): SmartSuggestion[] {
  const suggestions: SmartSuggestion[] = [];

  for (const item of items) {
    if (!item.active) continue;

    const stock = computeItemStock(item.code, ledger);
    const avgDaily = computeAvgDailyConsumption(item.code, ledger, 30);
    const leadTime = item.leadTimeDays || settings?.defaultLeadTimeDays || 4;

    // Rule 1: High consumption rate requires higher minStock
    // If (avgDaily * leadTime * 1.5) > minStock, recommend increasing minStock
    const recommendedMin = Math.ceil(avgDaily * leadTime * 1.5);
    if (avgDaily > 0.5 && recommendedMin > item.minStock * 1.4) {
      suggestions.push({
        id: `sug-min-${item.code}`,
        type: 'INCREASE_MIN',
        itemCode: item.code,
        itemName: item.name,
        title: `Increase safety threshold for ${item.name}`,
        message: `High velocity of ${avgDaily}/day × ${leadTime}d lead time risks stockout. Suggest adjusting min from ${item.minStock} → ${recommendedMin} ${item.unit}.`,
        impact: 'Prevents lab downtime during hackathons',
        severity: 'warning',
        actionLabel: 'Update Min Stock',
      });
    }

    // Rule 2: Item dead for > 120 days but has high reorderQty set
    const daysIdle = getDaysAgo(stock.lastMovementDate);
    if (daysIdle > 120 && item.reorderQty && item.reorderQty > 10 && !item.keepExempt) {
      suggestions.push({
        id: `sug-reorder-${item.code}`,
        type: 'DECREASE_REORDER',
        itemCode: item.code,
        itemName: item.name,
        title: `Reduce reorder batch size for ${item.name}`,
        message: `No transactions in ${daysIdle} days. Reset reorder quantity from ${item.reorderQty} to 0 or lower threshold to prevent over-purchasing.`,
        impact: `Avoids tying up ~₹${((item.reorderQty || 0) * item.unitCost).toLocaleString('en-IN')}`,
        severity: 'info',
        actionLabel: 'Adjust Reorder',
      });
    }

    // Rule 3: Completely out of stock component with high student demand
    if (stock.available === 0 && stock.total === 0) {
      suggestions.push({
        id: `sug-crit-${item.code}`,
        type: 'CRITICAL_REORDER',
        itemCode: item.code,
        itemName: item.name,
        title: `Stockout: ${item.name}`,
        message: `Total inventory is zero. Lead time from ${item.supplier} is ${leadTime} days.`,
        impact: 'Immediate procurement required',
        severity: 'critical',
        actionLabel: 'Create PO',
      });
    }
  }

  return suggestions.slice(0, 8);
}

/**
 * Aggregates inventory capital value grouped by category
 */
export function getCategoryStockDistribution(
  items: Item[],
  ledger: LedgerEntry[]
): CategoryValueChartPoint[] {
  const map = new Map<string, { count: number; value: number }>();

  for (const item of items) {
    if (!item.active) continue;
    const stock = computeItemStock(item.code, ledger);
    const value = stock.total * (item.unitCost || 0);

    const cur = map.get(item.category) || { count: 0, value: 0 };
    map.set(item.category, {
      count: cur.count + 1,
      value: cur.value + value,
    });
  }

  const result: CategoryValueChartPoint[] = [];
  for (const [catCode, data] of Array.from(map.entries())) {
    const cat = getCategory(catCode);
    result.push({
      categoryCode: catCode,
      categoryName: cat ? cat.name.split('&')[0].trim() : catCode,
      kind: cat ? cat.kind : 'component',
      skuCount: data.count,
      totalValue: Math.round(data.value),
    });
  }

  return result.sort((a, b) => b.totalValue - a.totalValue);
}

/**
 * Generates daily transaction trends for the past 14 days
 */
export function getDailyActivityTrend(ledger: LedgerEntry[], days: number = 14): DailyUsageTrendPoint[] {
  const trend: DailyUsageTrendPoint[] = [];

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const displayDate = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

    let consumedCount = 0;
    let issuedCount = 0;
    let returnedCount = 0;

    for (const entry of ledger) {
      if (entry.timestamp.startsWith(dateStr)) {
        if (entry.type === 'CONSUME') consumedCount += entry.qty;
        if (entry.type === 'ISSUE') issuedCount += entry.qty;
        if (entry.type === 'RETURN') returnedCount += entry.qty;
      }
    }

    trend.push({
      date: dateStr,
      displayDate,
      consumedCount,
      issuedCount,
      returnedCount,
    });
  }

  return trend;
}

/**
 * Aggregates inventory capital valuation by category
 */
export function getCategoryValuationData(items: Item[]): { category: string; totalValue: number; count: number }[] {
  const map = new Map<string, { totalValue: number; count: number }>();
  for (const item of items) {
    const cur = map.get(item.category) || { totalValue: 0, count: 0 };
    cur.totalValue += (item.maxStock || item.minStock || 10) * (item.unitCost || 0);
    cur.count += 1;
    map.set(item.category, cur);
  }
  return Array.from(map.entries()).map(([cat, val]) => ({
    category: cat,
    totalValue: Math.round(val.totalValue),
    count: val.count,
  })).sort((a, b) => b.totalValue - a.totalValue);
}

/**
 * Returns daily activity trend formatted for Recharts
 */
export function getDailyActivityTrends(ledger: LedgerEntry[], days: number = 14) {
  const points = getDailyActivityTrend(ledger, days);
  return points.map((p) => ({
    date: p.displayDate,
    issues: p.issuedCount,
    returns: p.returnedCount,
    consumed: p.consumedCount,
  }));
}
