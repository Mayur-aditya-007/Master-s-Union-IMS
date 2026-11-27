export type TxType =
  | 'RECEIVE'
  | 'ISSUE'
  | 'RETURN'
  | 'CONSUME'
  | 'DAMAGE'
  | 'REPAIR'
  | 'WRITE_OFF'
  | 'ADJUST';

export type ReturnCondition = 'Good' | 'Damaged' | 'Lost';

export type ItemKind = 'component' | 'consumable';

export type AssetStatus = 'Operational' | 'Under Maintenance' | 'Damaged' | 'Beyond Repair';

export interface AssetUnit {
  tag: string; // e.g. TLS-003-A01
  status: AssetStatus;
  notes?: string;
}

export interface Item {
  code: string; // e.g. MCU-001
  name: string;
  kind: ItemKind;
  category: string; // e.g. MCU, SEN, WIR
  subcategory: string;
  unit: string; // pcs, m, box, roll
  zone: string; // ZONE-A to ZONE-H
  bin: string; // BIN-01 to BIN-20
  minStock: number;
  maxStock: number;
  reorderQty?: number;
  supplier: string;
  unitCost: number; // in INR
  leadTimeDays: number;
  isAssetTracked: boolean;
  assets?: AssetUnit[];
  active: boolean;
  keepExempt?: boolean; // "Keep (specialised)" toggle to exempt from dead stock alert
  keepSpecialised?: boolean;
  notes?: string;
  description?: string;
  shelf?: string;
  reorderPoint?: number;
  datasheetUrl?: string;
  tags?: string[];
  assetTracking?: boolean;
  assetUnits?: any[];
}

export interface LedgerEntryEffect {
  available: number;
  issued: number;
  damaged: number;
  total: number;
}

export interface LedgerEntry {
  id: string; // TR-0001
  timestamp: string; // ISO 8601
  itemCode: string;
  type: TxType;
  qty: number; // positive magnitude
  effect: LedgerEntryEffect; // signed deltas
  refId?: string; // allotment id / PO id / faulty id
  actor: string; // user name/role
  note?: string;
  itemName?: string;
  balanceAfter?: number;
  qtyChanged?: number;
  recipientName?: string;
  referenceId?: string;
}

export interface Student {
  id: string; // STU-001
  name: string;
  rollNo: string;
  rollNumber?: string;
  email: string;
  program: string; // e.g. PGP TBM (Tech & Business Management)
  cohort?: string;
  batch: string; // e.g. Co2025
  phone: string;
  activeAllotmentsCount: number;
  activeLoansCount?: number;
  totalLoansCount?: number;
  flaggedIssuesCount: number; // count of lost or damaged returns
  lostOrDamagedCount?: number;
}

export type AllotmentStatus = 'ACTIVE' | 'RETURNED' | 'OVERDUE' | 'PARTIALLY_RETURNED';

export interface Allotment {
  id: string; // ALT-0001
  studentId: string;
  studentName: string;
  studentRollNo: string;
  studentRoll?: string;
  programBatch: string;
  projectName: string;
  itemCode: string;
  itemName: string;
  qtyIssued: number;
  qtyReturned: number;
  qtyPending: number; // qtyIssued - qtyReturned
  issueDate: string; // ISO
  dueDate: string; // ISO
  returnedDate?: string;
  issuedBy: string;
  status: AllotmentStatus;
  lastCondition?: ReturnCondition;
  notes?: string;
}

export type FaultyStatus =
  | 'Awaiting repair'
  | 'Under maintenance'
  | 'Repaired'
  | 'Beyond repair'
  | 'AWAITING_REPAIR'
  | 'UNDER_MAINTENANCE'
  | 'REPAIRED'
  | 'BEYOND_REPAIR';

export interface FaultyRecord {
  id: string; // FLT-0001
  itemCode: string;
  itemName: string;
  assetTag?: string;
  qty: number;
  reason: string;
  reportedBy: string;
  date: string; // ISO
  reportedDate?: string;
  status: FaultyStatus;
  repairNotes?: string;
}

export interface PurchaseOrderItem {
  itemCode: string;
  itemName: string;
  qty: number;
  unitCost: number;
}

export type POStatus = 'OPEN' | 'ORDERED' | 'RECEIVED' | 'CANCELLED';

export interface PurchaseOrder {
  id: string; // PO-0001
  poNumber: string; // PO-2026-001
  createdAt: string; // ISO
  expectedDelivery: string; // ISO
  supplier: string;
  status: POStatus;
  items: PurchaseOrderItem[];
  totalCost: number;
  notes?: string;
}

export type PrimaryStatusBadge =
  | 'OUT_OF_STOCK'
  | 'REORDER'
  | 'LOW'
  | 'HEALTHY'
  | 'ON_ORDER'
  | 'SLOW_DEAD';

export type ItemStatus = PrimaryStatusBadge;

export interface ItemStatusResult {
  primary: PrimaryStatusBadge;
  secondary?: 'FAULTY';
  faultyCount: number;
  isOnOrder: boolean;
  isDeadStock: boolean;
  daysIdle: number;
  label: string;
  description: string;
}

export interface DerivedStock {
  available: number;
  issued: number;
  damaged: number;
  total: number;
  lastMovementDate?: string;
  avgDailyUse30d: number;
  daysOfStockRemaining: number;
  stockValue: number; // available * unitCost
  totalValue: number; // total * unitCost
  status: ItemStatusResult;
}

export interface LabSettings {
  labName: string;
  institutionName: string;
  organization?: string;
  deadStockDays: number; // default 90
  lowStockMultiplier: number; // default 1.5
  defaultLeadTimeDays: number; // default 7
  defaultLoanPeriodDays: number; // default 7
  defaultLoanDays?: number;
  currencySymbol: string;
  currencyLocale: string;
}

export interface LabKpis {
  totalSkus: number;
  componentSkus: number;
  consumableSkus: number;
  totalStockValue: number; // total available INR
  totalInventoryCapital: number; // total stock INR
  totalInventoryValue: number;
  totalUnitsCount: number;
  belowMinCount: number;
  outOfStockCount: number;
  deadStockCount: number;
  deadStockValue: number; // capital locked in dead inventory
  deadStockCapital: number;
  faultyUnitsCount: number;
  faultyCount: number;
  activeAllotmentsCount: number;
  overdueAllotmentsCount: number;
  openPoCount: number;
}

export interface CategoryDef {
  code: string;
  name: string;
  kind: ItemKind;
  description: string;
}

export interface ZoneDef {
  code: string; // e.g. ZONE-A
  name: string;
  color: string; // Tailwind color or hex
  colorHex?: string;
  description: string;
}
