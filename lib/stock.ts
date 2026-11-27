import {
  LedgerEntry,
  Item,
  DerivedStock,
  ItemStatusResult,
  LabSettings,
  LabKpis,
  FaultyRecord,
  Allotment,
  PurchaseOrder,
} from '@/types';
import { computeItemStatus } from './status';

/**
 * Calculates raw stock levels for a specific item exclusively from the ledger entries.
 * Core Architecture Rule: Stock quantities are NEVER edited directly.
 * Every movement is a ledger entry, and all quantities are derived from the ledger.
 */
export function computeItemStock(
  itemCode: string,
  ledger: LedgerEntry[]
): {
  available: number;
  issued: number;
  damaged: number;
  total: number;
  lastMovementDate?: string;
} {
  let available = 0;
  let issued = 0;
  let damaged = 0;
  let total = 0;
  let lastMovementDate: string | undefined = undefined;

  // Filter entries for this item and sort chronologically
  const entries = ledger.filter((e) => e.itemCode === itemCode);

  for (const entry of entries) {
    available += entry.effect.available;
    issued += entry.effect.issued;
    damaged += entry.effect.damaged;
    total += entry.effect.total;

    if (!lastMovementDate || new Date(entry.timestamp) > new Date(lastMovementDate)) {
      lastMovementDate = entry.timestamp;
    }
  }

  return {
    available: Math.max(0, available),
    issued: Math.max(0, issued),
    damaged: Math.max(0, damaged),
    total: Math.max(0, total),
    lastMovementDate,
  };
}

/**
 * Computes average daily usage over the past N days (default 30 days)
 * Considers both CONSUME and ISSUE (for items that were consumed or left the lab)
 */
export function computeAvgDailyConsumption(
  itemCode: string,
  ledger: LedgerEntry[],
  days: number = 30
): number {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);

  const relevantEntries = ledger.filter(
    (e) =>
      e.itemCode === itemCode &&
      (e.type === 'CONSUME' || e.type === 'ISSUE') &&
      new Date(e.timestamp) >= cutoff
  );

  const totalUsed = relevantEntries.reduce((sum, e) => sum + e.qty, 0);
  return Number((totalUsed / days).toFixed(2));
}

/**
 * Computes estimated days of stock remaining based on available stock and 30-day average usage.
 * Returns 999 if no usage detected (infinite / dead).
 */
export function computeDaysOfStock(available: number, avgDailyUse: number): number {
  if (available <= 0) return 0;
  if (avgDailyUse <= 0) return 999;
  return Math.round(available / avgDailyUse);
}

/**
 * Computes full derived stock and status for a single item.
 */
export function computeItemFullDerived(
  item: Item,
  ledger: LedgerEntry[],
  openPurchaseOrders: PurchaseOrder[],
  settings: LabSettings
): DerivedStock {
  const rawStock = computeItemStock(item.code, ledger);
  const avgDailyUse30d = computeAvgDailyConsumption(item.code, ledger, 30);
  const daysOfStockRemaining = computeDaysOfStock(rawStock.available, avgDailyUse30d);

  const status = computeItemStatus(
    item,
    rawStock,
    openPurchaseOrders,
    settings.deadStockDays,
    settings.lowStockMultiplier
  );

  const stockValue = rawStock.available * (item.unitCost || 0);
  const totalValue = rawStock.total * (item.unitCost || 0);

  return {
    ...rawStock,
    avgDailyUse30d,
    daysOfStockRemaining,
    stockValue,
    totalValue,
    status,
  };
}

/**
 * Computes derived stock map for all items.
 */
export function computeAllItemsStock(
  items: Item[],
  ledger: LedgerEntry[],
  openPurchaseOrders: PurchaseOrder[],
  settings: LabSettings
): Map<string, DerivedStock> {
  const map = new Map<string, DerivedStock>();
  for (const item of items) {
    map.set(item.code, computeItemFullDerived(item, ledger, openPurchaseOrders, settings));
  }
  return map;
}

/**
 * Calculates high-level lab KPIs across inventory, allotments, and purchase orders.
 */
export function computeLabKpis(
  items: Item[],
  ledger: LedgerEntry[],
  faultyList: FaultyRecord[],
  allotments: Allotment[],
  purchaseOrders: PurchaseOrder[],
  settings: LabSettings
): LabKpis {
  let componentSkus = 0;
  let consumableSkus = 0;
  let totalStockValue = 0;
  let totalInventoryCapital = 0;
  let belowMinCount = 0;
  let outOfStockCount = 0;
  let deadStockCount = 0;
  let deadStockValue = 0;
  let totalUnitsCount = 0;

  const stockMap = computeAllItemsStock(items, ledger, purchaseOrders, settings);

  for (const item of items) {
    if (!item.active) continue;
    if (item.kind === 'component') componentSkus++;
    if (item.kind === 'consumable') consumableSkus++;

    const stock = stockMap.get(item.code);
    if (!stock) continue;

    totalStockValue += stock.stockValue;
    totalInventoryCapital += stock.totalValue;
    totalUnitsCount += stock.total;

    if (stock.available === 0) {
      outOfStockCount++;
    } else if (stock.available <= item.minStock) {
      belowMinCount++;
    }

    if (stock.status.isDeadStock) {
      deadStockCount++;
      deadStockValue += stock.totalValue;
    }
  }

  const faultyUnitsCount = faultyList.filter(
    (f) => f.status === 'Awaiting repair' || f.status === 'Under maintenance'
  ).reduce((sum, f) => sum + f.qty, 0);

  const activeAllotmentsCount = allotments.filter((a) => a.status === 'ACTIVE' || a.status === 'OVERDUE').length;
  const overdueAllotmentsCount = allotments.filter((a) => a.status === 'OVERDUE').length;
  const openPoCount = purchaseOrders.filter((po) => po.status === 'OPEN').length;

  return {
    totalSkus: componentSkus + consumableSkus,
    componentSkus,
    consumableSkus,
    totalStockValue,
    totalInventoryCapital,
    totalInventoryValue: totalInventoryCapital,
    totalUnitsCount,
    belowMinCount,
    outOfStockCount,
    deadStockCount,
    deadStockValue,
    deadStockCapital: deadStockValue,
    faultyUnitsCount,
    faultyCount: faultyUnitsCount,
    activeAllotmentsCount,
    overdueAllotmentsCount,
    openPoCount,
  };
}
