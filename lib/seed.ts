import itemsData from '@/data/items.json';
import studentsData from '@/data/students.json';
import allotmentsData from '@/data/allotments.json';
import faultyData from '@/data/faulty.json';
import purchaseOrdersData from '@/data/purchase_orders.json';
import ledgerData from '@/data/ledger.json';
import settingsData from '@/data/settings.json';

import {
  Item,
  Student,
  Allotment,
  FaultyRecord,
  PurchaseOrder,
  LedgerEntry,
  LabSettings,
} from '@/types';

export interface SeedPackage {
  items: Item[];
  students: Student[];
  allotments: Allotment[];
  faulty: FaultyRecord[];
  purchaseOrders: PurchaseOrder[];
  ledger: LedgerEntry[];
  settings: LabSettings;
}

export function getInitialSeedData(): SeedPackage {
  return {
    items: itemsData as Item[],
    students: studentsData as Student[],
    allotments: allotmentsData as Allotment[],
    faulty: faultyData as FaultyRecord[],
    purchaseOrders: purchaseOrdersData as PurchaseOrder[],
    ledger: ledgerData as LedgerEntry[],
    settings: settingsData as LabSettings,
  };
}
