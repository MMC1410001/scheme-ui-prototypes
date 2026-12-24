import { useScheme } from "@/lib/scheme-store";
import { BLOCKS, REGIONS, type InBillRow } from "@/lib/scheme-data";
import { EditableCell } from "./EditableCell";
import { cn } from "@/lib/utils";
import { Plus, Trash2, Globe, Pencil } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useMemo } from "react";

export function SchemeGrid() {
  const { letters, activeLetterId, activeBlockId, updateCell, addRow, deleteRow, selectRow, selectedRowId, changes, openEditor, selectedRegionCodes } = useScheme();
  const letter = letters.find(l => l.id === activeLetterId)!;
  const rows = letter.rows;
  const block = BLOCKS.find((b) => b.id === activeBlockId)!;
  
  // Sort by subtype: Interior -> Exterior -> All
  const visibleRows = rows.filter((r) => {
    if (r.blockId !== activeBlockId) return false;
    if (selectedRegionCodes.length === 0) return r.regionScope === "ALL_28";
    
    // If it's a national row, it's always visible
    if (r.regionScope === "ALL_28") return true;
    
    // Keep natural order so new rows stay at the bottom
    return selectedRegionCodes.some(code => r.regionScope.includes(code));
  });

  const editedRowIds = new Set(changes.map((c) => c.rowId));

  const selectedRegion = useMemo(() => {
    if (selectedRegionCodes.length === 1) {
      return REGIONS.find(r => r.code === selectedRegionCodes[0]);
    }
    return null;
  }, [selectedRegionCodes]);

  const formatRegionVal = (row: InBillRow) => {
    if (!selectedRegion) return null;
    const data = row.regionData?.[selectedRegion.code];
    if (!data) return "Master Baseline";
    
    if (row.billingFrequency === 'MONTHLY') {
      return `${data.p1_10}% (Full)`;
    }
    return `${data.p1_10} / ${data.p11_20} / ${data.p21_30}`;
  };

  const isAllIndia = selectedRegionCodes.length === 0;

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-white">
      {/* Excel Header Information */}
      <div className="px-4 py-2 border-b border-border bg-[#F8F9FA] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-tight">Super Category</span>
            <h1 className="text-sm font-black text-foreground">{block.label}</h1>
          </div>
          <div className="h-8 w-[1px] bg-border mx-2" />
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-tight">Viewing Context</span>
            <span className={cn(
              "text-[12px] font-bold flex items-center gap-1",
              isAllIndia ? "text-success" : "text-primary"
            )}>
              <span className={cn("h-1.5 w-1.5 rounded-full", isAllIndia ? "bg-success" : "bg-primary")} />
              {selectedRegion ? `${selectedRegion.name} Overrides` : isAllIndia ? "All India Master" : `${selectedRegionCodes.length} Regions Selected`}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => addRow(activeBlockId)}
            className="inline-flex items-center gap-1.5 rounded-md bg-primary text-primary-foreground px-3 py-1 text-[12px] font-bold hover:bg-primary/90 shadow-sm"
          >
            <Plus className="h-3.5 w-3.5" /> Add New Row
          </button>
        </div>
      </div>

      {/* Spreadsheet Workspace */}
      <div className="flex-1 overflow-auto relative">
        <table className="excel-grid w-full">
          <thead>
            {/* Excel Column Headers (A, B, C...) */}
            <tr className="sticky top-0 z-20 h-6">
              <th className="excel-row-header !bg-[#E6E6E6]"></th>
              <th className="excel-header-cell !bg-[#E6E6E6] w-10"></th>
              <th className="excel-header-cell !bg-[#E6E6E6] min-w-[180px]">A</th>
              <th className="excel-header-cell !bg-[#E6E6E6] w-32">B</th>
              <th className="excel-header-cell !bg-[#E6E6E6] min-w-[280px]">C</th>
              <th className="excel-header-cell !bg-[#E6E6E6] w-40">D</th>
              <th className="excel-header-cell !bg-[#E6E6E6] w-20"></th>
            </tr>
            {/* Functional Column Headers */}
            <tr className="sticky top-[24px] z-20 h-7">
              <th className="excel-row-header !bg-[#E6E6E6]">#</th>
              <th className="excel-header-cell w-10">
                <Globe className="h-3 w-3 mx-auto" />
              </th>
              <th className="excel-header-cell text-left px-3 text-[#333] font-bold">Category</th>
              <th className="excel-header-cell text-left px-3 text-[#333] font-bold">Subtype</th>
              <th className="excel-header-cell text-left px-3 text-[#333] font-bold">Products</th>
              <th className="excel-header-cell text-[#333] font-bold uppercase tracking-tighter">
                 {selectedRegion ? `${selectedRegion.code} BILLING` : "Billing Overrides"}
              </th>
              <th className="excel-header-cell"></th>
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((row, i) => {
              const edited = editedRowIds.has(row.id);
              const selected = selectedRowId === row.id;
              return (
                <tr
                  key={row.id}
                  onClick={() => selectRow(row.id)}
                  className={cn(
                    "group transition-colors",
                    selected ? "bg-primary/5" : "hover:bg-muted/30",
                  )}
                >
                  {/* Row Number */}
                  <td className="excel-row-header tabular-nums">
                    {i + 1}
                  </td>
                  {/* Edit Indicator */}
                  <td className="excel-cell text-center">
                    {edited && (
                      <div className="h-2 w-2 rounded-full bg-primary mx-auto animate-pulse" title="Modified" />
                    )}
                  </td>
                  {/* Category */}
                  <td className={cn("excel-cell", selected && selectedRowId === row.id && "excel-cell-active")}>
                    <EditableCell 
                      value={row.category} 
                      onChange={(v) => updateCell(row.id, "category", v)} 
                      className="font-semibold"
                    />
                  </td>
                  {/* Subtype */}
                  <td className={cn("excel-cell", selected && selectedRowId === row.id && "excel-cell-active")}>
                    <EditableCell value={row.subtype} onChange={(v) => updateCell(row.id, "subtype", v as never)} />
                  </td>
                  {/* Products */}
                  <td className={cn("excel-cell px-3 py-1", selected && selectedRowId === row.id && "excel-cell-active")}>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-bold bg-muted text-muted-foreground border border-border">
                        {row.product}
                      </span>
                    </div>
                  </td>
                  {/* Billing Values */}
                  <td className={cn("excel-cell px-3", selected && selectedRowId === row.id && "excel-cell-active")}>
                    <Link
                      to="/scheme/values/$rowId"
                      params={{ rowId: row.id }}
                      className="w-full flex items-center justify-between group/cell"
                    >
                      {selectedRegion ? (
                        <div className="flex flex-col items-start leading-none py-1">
                           <span className={cn(
                             "text-[12px] font-black tabular-nums",
                             formatRegionVal(row) === "Master Baseline" ? "text-muted-foreground/50 italic" : "text-primary"
                           )}>
                             {formatRegionVal(row)}
                           </span>
                           <span className="text-[8px] font-bold text-muted-foreground uppercase opacity-0 group-hover/cell:opacity-100 transition-opacity">Click to adjust</span>
                        </div>
                      ) : (
                        <div className={cn(
                          "w-full flex items-center justify-center gap-1.5 rounded py-1 text-[10px] font-black transition-all",
                          row.billingFrequency 
                            ? "text-primary bg-primary/5 border border-primary/10" 
                            : "bg-primary text-white shadow-sm shadow-primary/20"
                        )}>
                          {row.billingFrequency ? <Pencil className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                          {row.billingFrequency ? "EDIT VALUES" : "SET VALUES"}
                        </div>
                      )}
                    </Link>
                  </td>
                  {/* Actions */}
                  <td className="excel-cell text-center">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteRow(row.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive p-1 transition"
                      title="Delete row"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
            {visibleRows.length === 0 && (
              <tr>
                <td className="excel-row-header">1</td>
                <td colSpan={6} className="excel-cell px-6 py-12 text-center text-muted-foreground italic">
                  Empty section. Click "Add New Row" to begin building the scheme.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
