import { create } from "zustand";
import { SEED_ROWS, type InBillRow, type ChangeRecord } from "./scheme-data";

interface Letter {
  id: string;
  cycle: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  rows: InBillRow[];
  updatedAt: string;
}

interface State {
  letters: Letter[];
  activeLetterId: string;
  changes: ChangeRecord[];
  selectedRowId: string | null;
  activeBlockId: string;
  editingRowId: string | null;
  breakdownRowId: string | null;
  breakdownProductId: string | null;
  cloningLetterId: string | null;
  selectedRegionCodes: string[];
  emailDispatchOpen: boolean;

  // Actions
  setActiveLetter: (id: string) => void;
  setCloningLetter: (id: string | null) => void;
  setEmailDispatchOpen: (open: boolean) => void;
  cloneLetter: (id: string, defaultFrequency?: 'SEGMENTED' | 'MONTHLY') => void;
  updateRow: (rowId: string, patch: Partial<InBillRow>, reason?: string) => void;
  updateCell: (rowId: string, field: keyof InBillRow, value: any) => void;
  addRow: (blockId: string) => void;
  deleteRow: (rowId: string) => void;
  selectRow: (id: string | null) => void;
  setBlock: (id: string) => void;
  setRegions: (codes: string[]) => void;
  openEditor: (id: string | null) => void;
  openBreakdown: (id: string | null, productId?: string | null) => void;
  revertChange: (changeId: string) => void;
  clearAllChanges: () => void;
}

const CURRENT_USER = { name: "Aarav S.", role: "HO_MAKER" };

const INITIAL_LETTER: Letter = {
  id: "l_april_2026",
  cycle: "April 2026",
  status: "DRAFT",
  rows: SEED_ROWS,
  updatedAt: new Date().toISOString(),
};

export const useScheme = create<State>((set) => ({
  letters: [INITIAL_LETTER],
  activeLetterId: INITIAL_LETTER.id,
  changes: [],
  selectedRowId: null,
  activeBlockId: "01_emulsions",
  editingRowId: null,
  breakdownRowId: null,
  breakdownProductId: null,
  cloningLetterId: null,
  selectedRegionCodes: [],
  emailDispatchOpen: false,

  setActiveLetter: (id) => set({ activeLetterId: id, changes: [] }),
  setCloningLetter: (id) => set({ cloningLetterId: id }),
  setEmailDispatchOpen: (open) => set({ emailDispatchOpen: open }),

  cloneLetter: (id, defaultFrequency) =>
    set((s) => {
      const source = s.letters.find((l) => l.id === id);
      if (!source) return s;

      const [month, year] = source.cycle.split(" ");
      const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
      const nextMonthIdx = (months.indexOf(month) + 1) % 12;
      const nextYear = nextMonthIdx === 0 ? parseInt(year) + 1 : year;
      const nextCycle = `${months[nextMonthIdx]} ${nextYear}`;

      const newLetter: Letter = {
        ...source,
        id: `l_${Date.now()}`,
        cycle: nextCycle,
        status: "DRAFT",
        updatedAt: new Date().toISOString(),
        rows: source.rows.map(r => ({ 
          ...r, 
          billingFrequency: defaultFrequency || undefined 
        })),
      };

      return {
        letters: [newLetter, ...s.letters],
        activeLetterId: newLetter.id,
        changes: [],
      };
    }),

  openEditor: (id) => set({ editingRowId: id, selectedRowId: id ?? null }),
  openBreakdown: (id, productId = null) => set({ breakdownRowId: id, breakdownProductId: productId, selectedRowId: id ?? null }),

  updateCell: (rowId, field, value) => {
    // Helper to call updateRow
    const patch = { [field]: value };
    // @ts-ignore - we'll rely on the zustand set function inside updateRow
    useScheme.getState().updateRow(rowId, patch);
  },

  updateRow: (rowId, patch, reason) =>
    set((s) => {
      const letter = s.letters.find((l) => l.id === s.activeLetterId);
      if (!letter) return s;
      
      const row = letter.rows.find((r) => r.id === rowId);
      if (!row) return s;

      const ts = new Date().toISOString();
      const newChanges: ChangeRecord[] = [];
      (Object.keys(patch) as (keyof InBillRow)[]).forEach((field) => {
        const oldValue = row[field];
        const newValue = patch[field];
        if (JSON.stringify(oldValue) === JSON.stringify(newValue)) return;
        
        newChanges.push({
          id: `ch_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          rowId,
          blockId: row.blockId,
          field: String(field),
          oldValue,
          newValue,
          changedBy: CURRENT_USER,
          changeType: "EDIT",
          timestamp: ts,
          reason,
        });
      });

      if (newChanges.length === 0) return s;

      return {
        letters: s.letters.map(l => 
          l.id === s.activeLetterId 
            ? { ...l, rows: l.rows.map(r => r.id === rowId ? { ...r, ...patch } : r), updatedAt: ts }
            : l
        ),
        changes: [...newChanges.reverse(), ...s.changes],
      };
    }),

  addRow: (blockId) =>
    set((s) => {
      const id = `r_${Date.now()}`;
      const newRow: InBillRow = {
        id,
        blockId,
        category: "Luxury Emulsions",
        subtype: "Interior",
        product: "New Product",
        p1_10: 0,
        p11_20: 0,
        p21_30: 0,
        regionScope: "ALL_28",
        regionData: {},
      };
      
      return {
        letters: s.letters.map(l => 
          l.id === s.activeLetterId 
            ? { ...l, rows: [...l.rows, newRow], updatedAt: new Date().toISOString() }
            : l
        ),
        selectedRowId: id,
        editingRowId: id // Automatically open editor
      };
    }),

  deleteRow: (rowId) =>
    set((s) => ({
      letters: s.letters.map(l => 
        l.id === s.activeLetterId 
          ? { ...l, rows: l.rows.filter(r => r.id !== rowId), updatedAt: new Date().toISOString() }
          : l
      ),
      selectedRowId: s.selectedRowId === rowId ? null : s.selectedRowId,
    })),

  selectRow: (id) => set({ selectedRowId: id }),
  setBlock: (id) => set({ activeBlockId: id }),
  setRegions: (codes) => set({ selectedRegionCodes: codes }),

  revertChange: (changeId) =>
    set((s) => {
      const ch = s.changes.find((c) => c.id === changeId);
      if (!ch) return s;
      
      return {
        letters: s.letters.map(l => 
          l.id === s.activeLetterId 
            ? { ...l, rows: l.rows.map(r => r.id === ch.rowId ? { ...r, [ch.field]: ch.oldValue as never } : r) }
            : l
        ),
        changes: s.changes.filter((c) => c.id !== changeId),
      };
    }),

  clearAllChanges: () => set({ changes: [] }),
}));
