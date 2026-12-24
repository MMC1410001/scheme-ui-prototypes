import { useState, useEffect, useMemo } from "react";
import { useScheme } from "@/lib/scheme-store";
import { CATEGORIES, PRODUCTS, ALL_PRODUCTS, REGIONS, type InBillRow, type RegionScope } from "@/lib/scheme-data";
import { cn } from "@/lib/utils";
import { X, Search, Check, AlertCircle, CheckCircle2, Globe } from "lucide-react";

export function EditRowModal() {
  const { editingRowId, letters, activeLetterId, openEditor, updateRow } = useScheme();
  const letter = letters.find(l => l.id === activeLetterId)!;
  const rows = letter.rows;
  const row = rows.find((r) => r.id === editingRowId) ?? null;
  const open = !!row;

  const [draft, setDraft] = useState<InBillRow | null>(null);
  const [reason, setReason] = useState("");
  const [productSearch, setProductSearch] = useState("");
  const [regionSearch, setRegionSearch] = useState("");

  useEffect(() => {
    if (row) {
      setDraft(row);
      setReason("");
      setProductSearch("");
      setRegionSearch("");
    }
  }, [row?.id]);

  // Esc to close
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") openEditor(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, openEditor]);

  const diff = useMemo(() => {
    if (!row || !draft) return [] as { field: string; label: string; old: string; next: string }[];
    const out: { field: string; label: string; old: string; next: string }[] = [];
    const cmp = (label: string, field: keyof InBillRow, fmt: (v: unknown) => string = (v) => String(v)) => {
      if (JSON.stringify(row[field]) !== JSON.stringify(draft[field])) {
        out.push({ field: String(field), label, old: fmt(row[field]), next: fmt(draft[field]) });
      }
    };
    cmp("Category", "category");
    cmp("Subtype", "subtype");
    cmp("Product", "product");
    
    if (draft.billingFrequency === 'MONTHLY') {
      cmp("Full Month %", "p1_10", (v) => `${v}%`);
    } else {
      cmp("1–10th %", "p1_10", (v) => `${v}%`);
      cmp("11–20th %", "p11_20", (v) => `${v}%`);
      cmp("21–30th %", "p21_30", (v) => `${v}%`);
    }
    cmp("Region scope", "regionScope", (v) =>
      v === "ALL_28" ? "All 28 regions" : `${(v as string[]).length} regions`,
    );
    return out;
  }, [row, draft]);

  const errors = useMemo(() => {
    if (!draft) return [];
    const e: string[] = [];
    if (!draft.product) e.push("Product selection is required");
    if (Array.isArray(draft.regionScope) && draft.regionScope.length === 0) e.push("Select at least one region");
    
    const checkVal = (v: number, label: string) => {
      if (isNaN(v) || v < 0 || v > 100) e.push(`${label} must be 0–100`);
    };

    if (draft.billingFrequency === 'MONTHLY') {
      checkVal(draft.p1_10, "Full Month %");
    } else {
      checkVal(draft.p1_10, "Period 1–10th");
      checkVal(draft.p11_20, "Period 11–20th");
      checkVal(draft.p21_30, "Period 21–30th");
    }
    return e;
  }, [draft]);

  if (!open || !draft) return null;

  const set = <K extends keyof InBillRow>(field: K, value: InBillRow[K]) =>
    setDraft({ ...draft, [field]: value });

  const regionList: string[] =
    draft.regionScope === "ALL_28" ? REGIONS.map((r) => r.code) : (draft.regionScope as string[]);
  const allRegions = draft.regionScope === "ALL_28";

  const toggleRegion = (code: string) => {
    const current = allRegions ? REGIONS.map((r) => r.code) : (draft.regionScope as string[]);
    const next = current.includes(code) ? current.filter((c) => c !== code) : [...current, code];
    set("regionScope", next as RegionScope);
  };

  const groupedRegions = REGIONS.reduce<Record<string, typeof REGIONS>>((acc, r) => {
    if (!acc[r.zone]) acc[r.zone] = [];
    acc[r.zone].push(r);
    return acc;
  }, {});

  const filteredProducts = (cat: string) =>
    PRODUCTS[cat]?.filter((p) => p.toLowerCase().includes(productSearch.toLowerCase())) ?? [];

  const onSave = () => {
    if (errors.length) return;
    updateRow(draft.id, draft, reason || undefined);
    openEditor(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 backdrop-blur-sm p-4">
      <div className="w-full max-w-5xl max-h-[92vh] bg-card rounded-lg border border-border shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-border bg-muted/30">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Edit Row
            </div>
            <div className="text-sm font-semibold text-foreground">
              {row!.category} / {row!.subtype}
            </div>
          </div>
          <button
            onClick={() => openEditor(null)}
            className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-[1fr_340px] min-h-0">
          {/* Left: form */}
          <div className="overflow-auto p-5 space-y-5 border-r border-border">
            {/* Basic */}
            <Section title="Basic Info">
              <div className="grid grid-cols-2 gap-3">
                <Field label="Category">
                  <select
                    value={draft.category}
                    onChange={(e) => {
                      const newCat = e.target.value;
                      setDraft({ ...draft, category: newCat, product: "" });
                    }}
                    className="w-full rounded-md border border-input bg-background px-2.5 py-1.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Subtype">
                  <div className="flex gap-1">
                    {(["Interior", "Exterior", "All"] as const).map((s) => (
                      <button
                        key={s}
                        onClick={() => set("subtype", s)}
                        className={cn(
                          "flex-1 rounded-md border px-2 py-1.5 text-[12px] font-medium transition",
                          draft.subtype === s
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-input bg-background hover:bg-muted",
                        )}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </Field>
              </div>
            </Section>

            {/* Periods */}
            <Section title={draft.billingFrequency === 'MONTHLY' ? "Monthly Percentage" : "In-Bill Percentages"}>
              <div className={cn("grid gap-3", draft.billingFrequency === 'MONTHLY' ? "grid-cols-1 max-w-[140px]" : "grid-cols-3")}>
                {(draft.billingFrequency === 'MONTHLY' 
                  ? [{ key: "p1_10" as const, label: "Full Month %" }]
                  : [
                      { key: "p1_10" as const, label: "1–10th" },
                      { key: "p11_20" as const, label: "11–20th" },
                      { key: "p21_30" as const, label: "21–30th" },
                    ]
                ).map(({ key, label }) => (
                  <Field key={key} label={label}>
                    <div className="relative">
                      <input
                        type="number"
                        value={draft[key]}
                        onChange={(e) => set(key, Number(e.target.value))}
                        className="w-full rounded-md border border-input bg-background pl-2.5 pr-7 py-1.5 text-[13px] tabular-nums text-right focus:outline-none focus:ring-2 focus:ring-ring"
                      />
                      <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[12px] text-muted-foreground">
                        %
                      </span>
                    </div>
                  </Field>
                ))}
              </div>
            </Section>

            {/* Product */}
            <Section title="Product Selection">
              {draft.product && (
                <div className="flex flex-wrap gap-1.5 mb-2">
                  <span className="inline-flex items-center gap-1 rounded-md bg-primary/10 text-primary px-3 py-1 text-[13px] font-bold border border-primary/20">
                    {draft.product}
                  </span>
                </div>
              )}
              <div className="relative mb-2">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <input
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="Search products…"
                  className="w-full rounded-md border border-input bg-background pl-8 pr-2.5 py-1.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <div className="max-h-56 overflow-auto rounded-md border border-border divide-y divide-border">
                {(() => {
                  const cat = draft.category;
                  const list = filteredProducts(cat);
                  if (!list.length) return (
                    <div className="px-3 py-4 text-center text-[12px] text-muted-foreground italic">
                      No products found for {cat}
                    </div>
                  );
                  return (
                    <div key={cat}>
                      <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground bg-muted/50">
                        {cat}
                      </div>
                      {list.map((p) => {
                        const active = draft.product === p;
                        return (
                          <button
                            key={p}
                            onClick={() => set("product", p)}
                            className="w-full flex items-center gap-2 px-2.5 py-1.5 text-[13px] text-left hover:bg-accent/50"
                          >
                            <span
                              className={cn(
                                "h-4 w-4 rounded-full border flex items-center justify-center shrink-0",
                                active ? "bg-primary border-primary" : "border-input bg-background",
                              )}
                            >
                              {active && <div className="h-1.5 w-1.5 rounded-full bg-primary-foreground" />}
                            </span>
                            <span className={cn("flex-1 truncate", active && "font-bold text-primary")}>{p}</span>
                          </button>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            </Section>

            {/* Regions */}
            <Section title="Region Scope">
              <div className="flex gap-2 mb-2">
                <button
                  onClick={() => set("regionScope", "ALL_28")}
                  className={cn(
                    "flex-1 rounded-md border px-2.5 py-1.5 text-[12px] font-medium",
                    allRegions
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-input bg-background hover:bg-muted",
                  )}
                >
                  <Globe className="h-3 w-3 inline mr-1" /> All 28 regions
                </button>
                <button
                  onClick={() => set("regionScope", regionList.slice(0, regionList.length - 1) as RegionScope)}
                  className={cn(
                    "flex-1 rounded-md border px-2.5 py-1.5 text-[12px] font-medium",
                    !allRegions
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-input bg-background hover:bg-muted",
                  )}
                >
                  Custom regions
                </button>
              </div>
              {!allRegions && (
                <>
                  <div className="relative mb-2">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                    <input
                      value={regionSearch}
                      onChange={(e) => setRegionSearch(e.target.value)}
                      placeholder="Search regions…"
                      className="w-full rounded-md border border-input bg-background pl-8 pr-2.5 py-1.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>
                  <div className="max-h-64 overflow-auto rounded-md border border-border divide-y divide-border">
                    {Object.entries(groupedRegions).map(([zone, list]) => {
                      const filtered = list.filter(
                        (r) =>
                          r.name.toLowerCase().includes(regionSearch.toLowerCase()) ||
                          r.code.toLowerCase().includes(regionSearch.toLowerCase()),
                      );
                      if (!filtered.length) return null;
                      return (
                        <div key={zone}>
                          <div className="flex items-center justify-between px-2.5 py-1 bg-muted/50">
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                              {zone}
                            </span>
                            <button
                              onClick={() => {
                                const codes = list.map((r) => r.code);
                                const allSelected = codes.every((c) => regionList.includes(c));
                                const next = allSelected
                                  ? regionList.filter((c) => !codes.includes(c))
                                  : Array.from(new Set([...regionList, ...codes]));
                                set("regionScope", next as RegionScope);
                              }}
                              className="text-[10px] text-primary hover:underline"
                            >
                              Toggle zone
                            </button>
                          </div>
                          {filtered.map((r) => {
                            const active = regionList.includes(r.code);
                            return (
                              <button
                                key={r.code}
                                onClick={() => toggleRegion(r.code)}
                                className="w-full flex items-center gap-2 px-2.5 py-1.5 text-[13px] text-left hover:bg-accent/50"
                              >
                                <span
                                  className={cn(
                                    "h-4 w-4 rounded border flex items-center justify-center shrink-0",
                                    active ? "bg-primary border-primary" : "border-input bg-background",
                                  )}
                                >
                                  {active && <Check className="h-3 w-3 text-primary-foreground" />}
                                </span>
                                <span className="flex-1 truncate">{r.name}</span>
                                <span className="text-[10px] text-muted-foreground tabular-nums">{r.code}</span>
                              </button>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>
                      {regionList.length} of {REGIONS.length} regions selected
                    </span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => set("regionScope", [] as RegionScope)}
                        className="hover:text-foreground"
                      >
                        Clear all
                      </button>
                      <button
                        onClick={() => set("regionScope", "ALL_28")}
                        className="hover:text-foreground"
                      >
                        Select all
                      </button>
                    </div>
                  </div>
                </>
              )}
            </Section>

            <Section title="Note">
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value.slice(0, 200))}
                placeholder="e.g. High demand in JHK Q1"
                rows={2}
                className="w-full rounded-md border border-input bg-background px-2.5 py-1.5 text-[13px] focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <div className="text-right text-[10px] text-muted-foreground mt-1">
                {reason.length}/200
              </div>
            </Section>
          </div>

          {/* Right: preview */}
          <div className="overflow-auto p-5 bg-muted/20 space-y-4">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                Change Preview
              </div>
              {diff.length === 0 ? (
                <div className="text-[12px] text-muted-foreground italic">No changes yet.</div>
              ) : (
                <div className="space-y-2">
                  {diff.map((d) => (
                    <div key={d.field} className="rounded-md bg-background border border-border p-2.5">
                      <div className="text-[11px] font-medium text-muted-foreground">{d.label}</div>
                      <div className="mt-1 text-[12px]">
                        <span className="text-destructive line-through">{d.old}</span>
                        <span className="text-muted-foreground"> → </span>
                        <span className="text-success font-medium">{d.next}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                Validation
              </div>
              {errors.length === 0 ? (
                <div className="flex items-center gap-2 text-[12px] text-success">
                  <CheckCircle2 className="h-4 w-4" />
                  All fields valid
                </div>
              ) : (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-[12px] text-destructive font-medium">
                    <AlertCircle className="h-4 w-4" />
                    {errors.length} error{errors.length > 1 ? "s" : ""}
                  </div>
                  {errors.map((e, i) => (
                    <div key={i} className="text-[12px] text-destructive pl-6">
                      • {e}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                Impact
              </div>
              <div className="rounded-md bg-background border border-border p-2.5 text-[12px] text-foreground/80">
                Will affect{" "}
                <span className="font-semibold text-foreground">
                  {draft.regionScope === "ALL_28" ? 28 : (draft.regionScope as string[]).length}
                </span>{" "}
                region{(draft.regionScope === "ALL_28" ? 28 : (draft.regionScope as string[]).length) !== 1 ? "s" : ""}
                .
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-border bg-card">
          <button
            onClick={() => openEditor(null)}
            className="rounded-md border border-border bg-background px-3 py-1.5 text-[12px] font-medium hover:bg-muted"
          >
            Cancel
          </button>
          <button
            onClick={() => row && setDraft(row)}
            className="rounded-md border border-border bg-background px-3 py-1.5 text-[12px] font-medium hover:bg-muted"
          >
            Revert
          </button>
          <button
            onClick={onSave}
            disabled={errors.length > 0 || diff.length === 0}
            className="rounded-md bg-primary text-primary-foreground px-3 py-1.5 text-[12px] font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Save & Close
          </button>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
        {title}
      </div>
      {children}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-[11px] text-muted-foreground mb-1">{label}</span>
      {children}
    </label>
  );
}
