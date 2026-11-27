import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import {
  Item,
  Student,
  Allotment,
  FaultyRecord,
  PurchaseOrder,
  LedgerEntry,
  LabSettings,
  TxType,
  ReturnCondition,
  DerivedStock,
  LabKpis,
} from '@/types';
import { getInitialSeedData } from '@/lib/seed';
import { computeItemStock, computeItemFullDerived, computeLabKpis } from '@/lib/stock';

export interface InventoryStoreState {
  items: Item[];
  students: Student[];
  allotments: Allotment[];
  faulty: FaultyRecord[];
  purchaseOrders: PurchaseOrder[];
  ledger: LedgerEntry[];
  settings: LabSettings;

  // Selectors / Getters
  getItemStock: (itemCode: string) => ReturnType<typeof computeItemStock>;
  getItemDerived: (itemCode: string) => DerivedStock | undefined;
  getLabKpis: () => LabKpis;
  getNextLedgerId: () => string;
  getNextAllotmentId: () => string;
  getNextFaultyId: () => string;
  getNextPOId: () => string;

  // Actions
  receiveStock: (params: {
    itemCode: string;
    qty: number;
    unitCost?: number;
    supplier?: string;
    note?: string;
    poId?: string;
    actor?: string;
  }) => { success: boolean; error?: string; entryId?: string };

  issueStock: (params: {
    studentId: string;
    itemCode: string;
    qty: number;
    projectName: string;
    dueDate: string;
    issuedBy?: string;
    notes?: string;
  }) => { success: boolean; error?: string; allotmentId?: string };

  returnStock: (params: {
    allotmentId: string;
    qty: number;
    condition: ReturnCondition;
    note?: string;
    actor?: string;
  }) => { success: boolean; error?: string };

  returnAllAllotment: (
    allotmentId: string,
    condition?: ReturnCondition,
    note?: string,
    actor?: string
  ) => { success: boolean; error?: string };

  consumeStock: (params: {
    itemCode: string;
    qty: number;
    usedBy: string;
    note?: string;
    project?: string;
    actor?: string;
  }) => { success: boolean; error?: string };

  markDamaged: (params: {
    itemCode: string;
    qty: number;
    reason: string;
    reportedBy: string;
    assetTag?: string;
    actor?: string;
  }) => { success: boolean; error?: string };

  repairItem: (params: {
    faultyId: string;
    note?: string;
    actor?: string;
  }) => { success: boolean; error?: string };

  writeOff: (params: {
    itemCode: string;
    qty: number;
    reason: string;
    faultyId?: string;
    actor?: string;
  }) => { success: boolean; error?: string };

  adjustStock: (params: {
    itemCode: string;
    actualCount: number;
    reason: string;
    actor: string;
  }) => { success: boolean; error?: string };

  addItem: (item: Item) => { success: boolean; error?: string };
  updateItem: (code: string, updates: Partial<Item>) => { success: boolean; error?: string };
  toggleKeepItem: (code: string) => void;

  createPO: (data: {
    supplier: string;
    expectedDelivery: string;
    items: { itemCode: string; itemName: string; qty: number; unitCost: number }[];
    notes?: string;
  }) => { success: boolean; poId?: string };

  receivePO: (poId: string, actor?: string) => { success: boolean; error?: string };

  updateSettings: (newSettings: Partial<LabSettings>) => void;
  resetToSampleData: () => void;
  exportJsonData: () => string;
}

export const useInventoryStore = create<InventoryStoreState>()(
  persist(
    (set, get) => {
      const initialSeed = getInitialSeedData();

      return {
        items: initialSeed.items,
        students: initialSeed.students,
        allotments: initialSeed.allotments,
        faulty: initialSeed.faulty,
        purchaseOrders: initialSeed.purchaseOrders,
        ledger: initialSeed.ledger,
        settings: initialSeed.settings,

        // --- SELECTORS ---
        getItemStock: (itemCode: string) => {
          return computeItemStock(itemCode, get().ledger);
        },

        getItemDerived: (itemCode: string) => {
          const item = get().items.find((i) => i.code === itemCode);
          if (!item) return undefined;
          return computeItemFullDerived(
            item,
            get().ledger,
            get().purchaseOrders,
            get().settings
          );
        },

        getLabKpis: () => {
          return computeLabKpis(
            get().items,
            get().ledger,
            get().faulty,
            get().allotments,
            get().purchaseOrders,
            get().settings
          );
        },

        getNextLedgerId: () => {
          const count = get().ledger.length + 1;
          return `TR-${String(count).padStart(4, '0')}`;
        },

        getNextAllotmentId: () => {
          const count = get().allotments.length + 1;
          return `ALT-${String(count).padStart(4, '0')}`;
        },

        getNextFaultyId: () => {
          const count = get().faulty.length + 1;
          return `FLT-${String(count).padStart(4, '0')}`;
        },

        getNextPOId: () => {
          const count = get().purchaseOrders.length + 1;
          return `PO-2026-${String(count).padStart(3, '0')}`;
        },

        // --- ACTIONS ---

        /**
         * RECEIVE Stock Movement:
         * available +, total +
         */
        receiveStock: ({ itemCode, qty, unitCost, supplier, note, poId, actor = 'Lab Admin' }) => {
          if (qty <= 0) return { success: false, error: 'Quantity must be greater than zero.' };

          const item = get().items.find((i) => i.code === itemCode);
          if (!item) return { success: false, error: `Item ${itemCode} not found.` };

          const entryId = get().getNextLedgerId();
          const newEntry: LedgerEntry = {
            id: entryId,
            timestamp: new Date().toISOString(),
            itemCode,
            type: 'RECEIVE',
            qty,
            effect: { available: qty, issued: 0, damaged: 0, total: qty },
            refId: poId,
            actor,
            note: note || (poId ? `Received from purchase order ${poId}` : `Stock receipt`),
          };

          set((state) => {
            const nextLedger = [...state.ledger, newEntry];

            // Update item unitCost/supplier if provided
            const nextItems = state.items.map((it) => {
              if (it.code === itemCode) {
                return {
                  ...it,
                  unitCost: unitCost !== undefined ? unitCost : it.unitCost,
                  supplier: supplier || it.supplier,
                };
              }
              return it;
            });

            // If received via PO, check if PO can be closed
            let nextPos = state.purchaseOrders;
            if (poId) {
              nextPos = state.purchaseOrders.map((po) => {
                if (po.id === poId || po.poNumber === poId) {
                  return { ...po, status: 'RECEIVED' as const };
                }
                return po;
              });
            }

            return { ledger: nextLedger, items: nextItems, purchaseOrders: nextPos };
          });

          return { success: true, entryId };
        },

        /**
         * ISSUE Stock Movement:
         * available -, issued +
         */
        issueStock: ({
          studentId,
          itemCode,
          qty,
          projectName,
          dueDate,
          issuedBy = 'Lab Staff',
          notes,
        }) => {
          if (qty <= 0) return { success: false, error: 'Quantity must be greater than zero.' };

          const item = get().items.find((i) => i.code === itemCode);
          if (!item) return { success: false, error: `Item ${itemCode} not found.` };

          if (item.kind !== 'component') {
            return {
              success: false,
              error: 'Only returnable components can be issued. Use "Consume" for consumables.',
            };
          }

          const currentStock = computeItemStock(itemCode, get().ledger);
          if (currentStock.available < qty) {
            return {
              success: false,
              error: `Insufficient stock. Only ${currentStock.available} ${item.unit} available.`,
            };
          }

          const student = get().students.find((s) => s.id === studentId);
          if (!student) return { success: false, error: `Student ${studentId} not found.` };

          const allotmentId = get().getNextAllotmentId();
          const ledgerId = get().getNextLedgerId();
          const timestamp = new Date().toISOString();

          const ledgerEntry: LedgerEntry = {
            id: ledgerId,
            timestamp,
            itemCode,
            type: 'ISSUE',
            qty,
            effect: { available: -qty, issued: qty, damaged: 0, total: 0 },
            refId: allotmentId,
            actor: issuedBy,
            note: `Issued to ${student.name} (${student.rollNo}) for ${projectName}`,
          };

          const newAllotment: Allotment = {
            id: allotmentId,
            studentId: student.id,
            studentName: student.name,
            studentRollNo: student.rollNo,
            programBatch: `${student.program} ${student.batch}`,
            projectName,
            itemCode,
            itemName: item.name,
            qtyIssued: qty,
            qtyReturned: 0,
            qtyPending: qty,
            issueDate: timestamp,
            dueDate,
            issuedBy,
            status: 'ACTIVE',
            notes,
          };

          set((state) => ({
            ledger: [...state.ledger, ledgerEntry],
            allotments: [newAllotment, ...state.allotments],
            students: state.students.map((s) =>
              s.id === studentId
                ? { ...s, activeAllotmentsCount: s.activeAllotmentsCount + 1 }
                : s
            ),
          }));

          return { success: true, allotmentId };
        },

        /**
         * RETURN Stock Movement:
         * - Good: issued -, available +
         * - Damaged: issued -, damaged + (NEVER increases available)
         * - Lost: issued -, total - (Write-off + flags student)
         */
        returnStock: ({ allotmentId, qty, condition, note, actor = 'Lab Staff' }) => {
          if (qty <= 0) return { success: false, error: 'Return quantity must be greater than zero.' };

          const allotment = get().allotments.find((a) => a.id === allotmentId);
          if (!allotment) return { success: false, error: 'Allotment record not found.' };

          if (qty > allotment.qtyPending) {
            return {
              success: false,
              error: `Cannot return ${qty}. Only ${allotment.qtyPending} currently pending.`,
            };
          }

          const timestamp = new Date().toISOString();
          const ledgerId = get().getNextLedgerId();

          let effect = { available: 0, issued: -qty, damaged: 0, total: 0 };
          let txType: TxType = 'RETURN';
          let newFaultyRecord: FaultyRecord | undefined = undefined;

          if (condition === 'Good') {
            effect = { available: qty, issued: -qty, damaged: 0, total: 0 };
            txType = 'RETURN';
          } else if (condition === 'Damaged') {
            // Damaged: issued -, damaged +. DOES NOT increase available!
            effect = { available: 0, issued: -qty, damaged: qty, total: 0 };
            txType = 'RETURN';

            newFaultyRecord = {
              id: get().getNextFaultyId(),
              itemCode: allotment.itemCode,
              itemName: allotment.itemName,
              qty,
              reason: note || `Returned damaged by ${allotment.studentName}`,
              reportedBy: `${allotment.studentName} (${allotment.studentRollNo})`,
              date: timestamp,
              status: 'Awaiting repair',
            };
          } else if (condition === 'Lost') {
            // Lost: issued -, total - (lost equipment write off)
            effect = { available: 0, issued: -qty, damaged: 0, total: -qty };
            txType = 'WRITE_OFF';
          }

          const ledgerEntry: LedgerEntry = {
            id: ledgerId,
            timestamp,
            itemCode: allotment.itemCode,
            type: txType,
            qty,
            effect,
            refId: allotmentId,
            actor,
            note: `Return (${condition}): ${qty}x by ${allotment.studentName}. ${note || ''}`.trim(),
          };

          const newQtyReturned = allotment.qtyReturned + qty;
          const newQtyPending = allotment.qtyIssued - newQtyReturned;
          const isComplete = newQtyPending === 0;

          set((state) => {
            const nextAllotments = state.allotments.map((a) => {
              if (a.id === allotmentId) {
                return {
                  ...a,
                  qtyReturned: newQtyReturned,
                  qtyPending: newQtyPending,
                  status: isComplete ? ('RETURNED' as const) : a.status,
                  lastCondition: condition,
                  returnedDate: isComplete ? timestamp : a.returnedDate,
                };
              }
              return a;
            });

            // Update student record
            const nextStudents = state.students.map((s) => {
              if (s.id === allotment.studentId) {
                return {
                  ...s,
                  activeAllotmentsCount: isComplete
                    ? Math.max(0, s.activeAllotmentsCount - 1)
                    : s.activeAllotmentsCount,
                  flaggedIssuesCount:
                    condition !== 'Good' ? s.flaggedIssuesCount + 1 : s.flaggedIssuesCount,
                };
              }
              return s;
            });

            const nextFaulty = newFaultyRecord
              ? [newFaultyRecord, ...state.faulty]
              : state.faulty;

            return {
              ledger: [...state.ledger, ledgerEntry],
              allotments: nextAllotments,
              students: nextStudents,
              faulty: nextFaulty,
            };
          });

          return { success: true };
        },

        returnAllAllotment: (allotmentId, condition = 'Good', note, actor) => {
          const allotment = get().allotments.find((a) => a.id === allotmentId);
          if (!allotment) return { success: false, error: 'Allotment record not found.' };
          if (allotment.qtyPending <= 0) return { success: false, error: 'No units pending return.' };
          return get().returnStock({
            allotmentId,
            qty: allotment.qtyPending,
            condition,
            note: note || 'Returned full pending allotment',
            actor,
          });
        },

        /**
         * CONSUME Stock Movement:
         * available -, total -
         */
        consumeStock: ({ itemCode, qty, usedBy, note, project, actor = 'Lab Staff' }) => {
          if (qty <= 0) return { success: false, error: 'Quantity must be greater than zero.' };

          const item = get().items.find((i) => i.code === itemCode);
          if (!item) return { success: false, error: `Item ${itemCode} not found.` };

          const stock = computeItemStock(itemCode, get().ledger);
          if (stock.available < qty) {
            return {
              success: false,
              error: `Insufficient stock. Only ${stock.available} ${item.unit} available for consumption.`,
            };
          }

          const ledgerEntry: LedgerEntry = {
            id: get().getNextLedgerId(),
            timestamp: new Date().toISOString(),
            itemCode,
            type: 'CONSUME',
            qty,
            effect: { available: -qty, issued: 0, damaged: 0, total: -qty },
            actor,
            note: `Consumed by ${usedBy}${project ? ` for ${project}` : ''}. ${note || ''}`.trim(),
          };

          set((state) => ({ ledger: [...state.ledger, ledgerEntry] }));
          return { success: true };
        },

        /**
         * DAMAGE Stock Movement:
         * available -, damaged +
         */
        markDamaged: ({ itemCode, qty, reason, reportedBy, assetTag, actor = 'Lab Staff' }) => {
          if (qty <= 0) return { success: false, error: 'Quantity must be greater than zero.' };

          const item = get().items.find((i) => i.code === itemCode);
          if (!item) return { success: false, error: `Item ${itemCode} not found.` };

          const stock = computeItemStock(itemCode, get().ledger);
          if (stock.available < qty) {
            return {
              success: false,
              error: `Only ${stock.available} ${item.unit} available in stock to mark as damaged.`,
            };
          }

          const timestamp = new Date().toISOString();
          const faultyId = get().getNextFaultyId();

          const ledgerEntry: LedgerEntry = {
            id: get().getNextLedgerId(),
            timestamp,
            itemCode,
            type: 'DAMAGE',
            qty,
            effect: { available: -qty, issued: 0, damaged: qty, total: 0 },
            refId: faultyId,
            actor,
            note: `Marked damaged: ${reason}${assetTag ? ` (${assetTag})` : ''}`,
          };

          const newFaulty: FaultyRecord = {
            id: faultyId,
            itemCode,
            itemName: item.name,
            assetTag,
            qty,
            reason,
            reportedBy,
            date: timestamp,
            status: 'Awaiting repair',
          };

          set((state) => {
            // If item has asset tracking, update that specific asset tag
            const nextItems = state.items.map((it) => {
              if (it.code === itemCode && it.assets && assetTag) {
                return {
                  ...it,
                  assets: it.assets.map((ast) =>
                    ast.tag === assetTag ? { ...ast, status: 'Damaged' as const } : ast
                  ),
                };
              }
              return it;
            });

            return {
              ledger: [...state.ledger, ledgerEntry],
              faulty: [newFaulty, ...state.faulty],
              items: nextItems,
            };
          });

          return { success: true };
        },

        /**
         * REPAIR Stock Movement:
         * damaged -, available +
         */
        repairItem: ({ faultyId, note, actor = 'Lab Technician' }) => {
          const faultyRecord = get().faulty.find((f) => f.id === faultyId);
          if (!faultyRecord) return { success: false, error: 'Faulty record not found.' };

          const qty = faultyRecord.qty;
          const ledgerEntry: LedgerEntry = {
            id: get().getNextLedgerId(),
            timestamp: new Date().toISOString(),
            itemCode: faultyRecord.itemCode,
            type: 'REPAIR',
            qty,
            effect: { available: qty, issued: 0, damaged: -qty, total: 0 },
            refId: faultyId,
            actor,
            note: `Repaired & restored to available stock: ${note || faultyRecord.reason}`,
          };

          set((state) => {
            const nextFaulty = state.faulty.map((f) =>
              f.id === faultyId
                ? { ...f, status: 'Repaired' as const, repairNotes: note }
                : f
            );

            const nextItems = state.items.map((it) => {
              if (it.code === faultyRecord.itemCode && it.assets && faultyRecord.assetTag) {
                return {
                  ...it,
                  assets: it.assets.map((ast) =>
                    ast.tag === faultyRecord.assetTag
                      ? { ...ast, status: 'Operational' as const }
                      : ast
                  ),
                };
              }
              return it;
            });

            return {
              ledger: [...state.ledger, ledgerEntry],
              faulty: nextFaulty,
              items: nextItems,
            };
          });

          return { success: true };
        },

        /**
         * WRITE_OFF Stock Movement:
         * total -, (damaged - or available -)
         */
        writeOff: ({ itemCode, qty, reason, faultyId, actor = 'Lab Director' }) => {
          if (qty <= 0) return { success: false, error: 'Quantity must be greater than zero.' };

          const stock = computeItemStock(itemCode, get().ledger);

          let effect = { available: 0, damaged: 0, issued: 0, total: -qty };
          if (faultyId) {
            effect = { available: 0, damaged: -qty, issued: 0, total: -qty };
          } else {
            if (stock.available < qty) {
              return { success: false, error: `Only ${stock.available} available to write off.` };
            }
            effect = { available: -qty, damaged: 0, issued: 0, total: -qty };
          }

          const ledgerEntry: LedgerEntry = {
            id: get().getNextLedgerId(),
            timestamp: new Date().toISOString(),
            itemCode,
            type: 'WRITE_OFF',
            qty,
            effect,
            refId: faultyId,
            actor,
            note: `Write off: ${reason}`,
          };

          set((state) => {
            const nextFaulty = faultyId
              ? state.faulty.map((f) =>
                  f.id === faultyId ? { ...f, status: 'Beyond repair' as const } : f
                )
              : state.faulty;

            return {
              ledger: [...state.ledger, ledgerEntry],
              faulty: nextFaulty,
            };
          });

          return { success: true };
        },

        /**
         * ADJUST Stock Movement (Cycle count corrections):
         * delta to available and total with mandatory reason
         */
        adjustStock: ({ itemCode, actualCount, reason, actor }) => {
          if (actualCount < 0) return { success: false, error: 'Actual count cannot be negative.' };
          if (!reason || reason.trim().length === 0) {
            return { success: false, error: 'Mandatory reason required for cycle-count adjustments.' };
          }

          const stock = computeItemStock(itemCode, get().ledger);
          const delta = actualCount - stock.available;

          if (delta === 0) {
            return { success: false, error: 'Actual count matches current available stock. No adjustment needed.' };
          }

          const ledgerEntry: LedgerEntry = {
            id: get().getNextLedgerId(),
            timestamp: new Date().toISOString(),
            itemCode,
            type: 'ADJUST',
            qty: Math.abs(delta),
            effect: { available: delta, issued: 0, damaged: 0, total: delta },
            actor,
            note: `Cycle count adjustment: ${reason} (Available changed from ${stock.available} → ${actualCount})`,
          };

          set((state) => ({ ledger: [...state.ledger, ledgerEntry] }));
          return { success: true };
        },

        // --- CATALOG ITEMS ---
        addItem: (item: Item) => {
          const exists = get().items.some((i) => i.code === item.code);
          if (exists) return { success: false, error: `Item with code ${item.code} already exists.` };

          set((state) => ({ items: [...state.items, item] }));
          return { success: true };
        },

        updateItem: (code: string, updates: Partial<Item>) => {
          set((state) => ({
            items: state.items.map((i) => (i.code === code ? { ...i, ...updates } : i)),
          }));
          return { success: true };
        },

        toggleKeepItem: (code: string) => {
          set((state) => ({
            items: state.items.map((i) =>
              i.code === code ? { ...i, keepExempt: !i.keepExempt } : i
            ),
          }));
        },

        // --- PURCHASE ORDERS ---
        createPO: ({ supplier, expectedDelivery, items, notes }) => {
          const poId = get().getNextPOId();
          const totalCost = items.reduce((sum, item) => sum + item.qty * item.unitCost, 0);

          const newPO: PurchaseOrder = {
            id: poId,
            poNumber: poId,
            createdAt: new Date().toISOString(),
            expectedDelivery,
            supplier,
            status: 'OPEN',
            items,
            totalCost,
            notes,
          };

          set((state) => ({
            purchaseOrders: [newPO, ...state.purchaseOrders],
          }));

          return { success: true, poId };
        },

        receivePO: (poId: string, actor = 'Lab Manager') => {
          const po = get().purchaseOrders.find((p) => p.id === poId || p.poNumber === poId);
          if (!po) return { success: false, error: 'Purchase order not found.' };
          if (po.status === 'RECEIVED') return { success: false, error: 'Purchase order is already received.' };

          // Create a RECEIVE ledger entry for every item in the PO
          const timestamp = new Date().toISOString();
          const newEntries: LedgerEntry[] = po.items.map((poi, idx) => ({
            id: `TR-${String(get().ledger.length + 1 + idx).padStart(4, '0')}`,
            timestamp,
            itemCode: poi.itemCode,
            type: 'RECEIVE',
            qty: poi.qty,
            effect: { available: poi.qty, issued: 0, damaged: 0, total: poi.qty },
            refId: po.poNumber,
            actor,
            note: `Received from PO ${po.poNumber} (${po.supplier})`,
          }));

          set((state) => ({
            ledger: [...state.ledger, ...newEntries],
            purchaseOrders: state.purchaseOrders.map((p) =>
              p.id === po.id ? { ...p, status: 'RECEIVED' as const } : p
            ),
          }));

          return { success: true };
        },

        // --- SETTINGS & PERSISTENCE ---
        updateSettings: (newSettings: Partial<LabSettings>) => {
          set((state) => ({ settings: { ...state.settings, ...newSettings } }));
        },

        resetToSampleData: () => {
          const fresh = getInitialSeedData();
          set({
            items: fresh.items,
            students: fresh.students,
            allotments: fresh.allotments,
            faulty: fresh.faulty,
            purchaseOrders: fresh.purchaseOrders,
            ledger: fresh.ledger,
            settings: fresh.settings,
          });
        },

        exportJsonData: () => {
          const state = get();
          return JSON.stringify(
            {
              exportDate: new Date().toISOString(),
              settings: state.settings,
              items: state.items,
              students: state.students,
              allotments: state.allotments,
              faulty: state.faulty,
              purchaseOrders: state.purchaseOrders,
              ledger: state.ledger,
            },
            null,
            2
          );
        },
      };
    },
    {
      name: 'mu-makers-lab-inventory-v1',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
