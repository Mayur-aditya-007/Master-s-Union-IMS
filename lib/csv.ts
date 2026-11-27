import { Item, Allotment, LedgerEntry, DerivedStock } from '@/types';
import { ReplenishmentItem } from './analytics';

/**
 * Converts array of objects to CSV string with proper quotes & escaping
 */
export function convertToCSV<T extends Record<string, any>>(
  data: T[],
  columns?: { key: keyof T; label: string }[]
): string {
  if (!data || data.length === 0) return '';

  const headers = columns ? columns.map((c) => c.label) : Object.keys(data[0]);

  const keys = columns
    ? columns.map((c) => c.key)
    : (Object.keys(data[0]) as (keyof T)[]);

  const escapeCell = (val: any): string => {
    if (val === null || val === undefined) return '""';
    const str = String(val).replace(/"/g, '""');
    return `"${str}"`;
  };

  const rows = data.map((row) =>
    keys.map((k) => escapeCell(row[k])).join(',')
  );

  return [headers.map((h) => `"${h}"`).join(','), ...rows].join('\r\n');
}

/**
 * Triggers a browser download of a CSV file
 */
export function downloadCSV(filename: string, csvContent: string): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename.endsWith('.csv') ? filename : `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Triggers a browser download of a JSON file
 */
export function downloadJSON(filename: string, jsonData: any): void {
  const content = typeof jsonData === 'string' ? jsonData : JSON.stringify(jsonData, null, 2);
  const blob = new Blob([content], { type: 'application/json;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename.endsWith('.json') ? filename : `${filename}.json`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Export full inventory items with live stock levels to CSV
 */
export function exportItemsToCSV(
  items: Item[],
  getItemDerived: (code: string) => DerivedStock | undefined
): string {
  const rows = items.map((item) => {
    const d = getItemDerived(item.code);
    return {
      Code: item.code,
      Name: item.name,
      Kind: item.kind,
      Category: item.category,
      Zone: item.zone,
      Bin: item.bin,
      Available: d?.available ?? 0,
      Issued: d?.issued ?? 0,
      Damaged: d?.damaged ?? 0,
      Total: d?.total ?? 0,
      MinStock: item.minStock,
      MaxStock: item.maxStock,
      UnitCost: item.unitCost,
      TotalValuation: (d?.total ?? 0) * (item.unitCost || 0),
      Supplier: item.supplier,
      Status: d?.status?.label || 'Healthy',
    };
  });

  return convertToCSV(rows);
}

/**
 * Export allotments ledger to CSV
 */
export function exportAllotmentsToCSV(allotments: Allotment[]): string {
  const rows = allotments.map((a) => ({
    AllotmentID: a.id,
    StudentID: a.studentId,
    StudentName: a.studentName,
    StudentRoll: a.studentRollNo,
    ProjectName: a.projectName,
    ItemCode: a.itemCode,
    ItemName: a.itemName,
    QtyIssued: a.qtyIssued,
    QtyReturned: a.qtyReturned,
    QtyPending: a.qtyPending,
    IssueDate: a.issueDate,
    DueDate: a.dueDate,
    Status: a.status,
    IssuedBy: a.issuedBy,
    Notes: a.notes || '',
  }));

  return convertToCSV(rows);
}

/**
 * Export entire movement ledger to CSV
 */
export function exportLedgerToCSV(ledger: LedgerEntry[]): string {
  const rows = ledger.map((tx) => ({
    ID: tx.id,
    Timestamp: tx.timestamp,
    Type: tx.type,
    ItemCode: tx.itemCode,
    Qty: tx.qty,
    DeltaAvailable: tx.effect.available,
    DeltaIssued: tx.effect.issued,
    DeltaDamaged: tx.effect.damaged,
    DeltaTotal: tx.effect.total,
    Actor: tx.actor,
    ReferenceID: tx.refId || '',
    Note: tx.note || '',
  }));

  return convertToCSV(rows);
}

/**
 * Export replenishment order list to CSV
 */
export function exportReplenishmentToCSV(reorderList: any[]): string {
  const rows = reorderList.map((r) => ({
    Code: r.item.code,
    Name: r.item.name,
    Zone: r.item.zone,
    Bin: r.item.bin,
    Available: r.available,
    MinStock: r.item.minStock,
    MaxStock: r.item.maxStock,
    OnOrder: r.pendingOrderedQty || r.onOrder || 0,
    SuggestedOrderQty: r.suggestedQty || r.suggestedOrderQty || 0,
    UnitCost: r.item.unitCost,
    TotalCost: (r.suggestedQty || r.suggestedOrderQty || 0) * (r.item.unitCost || 0),
    Supplier: r.item.supplier,
  }));

  return convertToCSV(rows);
}
