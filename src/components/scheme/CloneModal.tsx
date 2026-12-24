import { useState, useMemo } from "react";
import { useScheme } from "@/lib/scheme-store";
import { cn } from "@/lib/utils";
import { X, Copy, Table2, Calendar, ArrowRight } from "lucide-react";

export function CloneModal() {
  const { cloningLetterId, letters, setCloningLetter, cloneLetter } = useScheme();
  const sourceLetter = letters.find((l) => l.id === cloningLetterId);
  const open = !!sourceLetter;

  const [frequency, setFrequency] = useState<'SEGMENTED' | 'MONTHLY' | null>(null);

  const targetCycle = useMemo(() => {
    if (!sourceLetter) return "";
    const [month, year] = sourceLetter.cycle.split(" ");
    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const nextMonthIdx = (months.indexOf(month) + 1) % 12;
    const nextYear = nextMonthIdx === 0 ? parseInt(year) + 1 : year;
    return `${months[nextMonthIdx]} ${nextYear}`;
  }, [sourceLetter]);

  if (!open || !sourceLetter) return null;

  const onConfirm = () => {
    if (!frequency) return;
    cloneLetter(sourceLetter.id, frequency);
    setCloningLetter(null);
    setFrequency(null);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-foreground/40 backdrop-blur-md p-4">
      <div className="w-full max-w-2xl bg-card rounded-2xl border border-border shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-muted/30">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
              <Copy className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-foreground tracking-tight">Clone Scheme Cycle</h2>
              <p className="text-[11px] text-muted-foreground font-medium">Create a new month letter from {sourceLetter.cycle}</p>
            </div>
          </div>
          <button 
            onClick={() => setCloningLetter(null)}
            className="p-1.5 hover:bg-muted rounded-md transition-colors"
          >
            <X className="h-4 w-4 text-muted-foreground" />
          </button>
        </div>

        {/* Body */}
        <div className="p-8 space-y-8">
          <div className="flex items-center justify-center gap-4">
             <div className="px-4 py-2 rounded-xl bg-muted border border-border text-[13px] font-bold text-muted-foreground">
               {sourceLetter.cycle}
             </div>
             <ArrowRight className="h-4 w-4 text-muted-foreground" />
             <div className="px-4 py-2 rounded-xl bg-primary/10 border border-primary/20 text-[13px] font-black text-primary">
               {targetCycle}
             </div>
          </div>

          <div className="space-y-4">
            <div className="text-center">
              <h3 className="text-lg font-bold text-foreground">Select Default Billing Structure</h3>
              <p className="text-sm text-muted-foreground">This will be applied to all product rows in the new cycle.</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => setFrequency('SEGMENTED')}
                className={cn(
                  "relative flex flex-col items-center p-6 bg-card border-2 rounded-xl transition-all text-center gap-3",
                  frequency === 'SEGMENTED' ? "border-primary shadow-lg scale-[1.02]" : "border-border hover:border-muted-foreground/30"
                )}
              >
                <div className={cn(
                  "h-10 w-10 rounded-lg flex items-center justify-center transition-colors",
                  frequency === 'SEGMENTED' ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                )}>
                  <Table2 className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <div className="text-sm font-bold">3 Periods</div>
                  <div className="text-[10px] text-muted-foreground leading-tight">Split month into 10-day segments</div>
                </div>
                {frequency === 'SEGMENTED' && (
                  <div className="absolute top-2 right-2 h-4 w-4 bg-primary text-primary-foreground rounded-full flex items-center justify-center">
                    <Check className="h-2.5 w-2.5" />
                  </div>
                )}
              </button>

              <button
                onClick={() => setFrequency('MONTHLY')}
                className={cn(
                  "relative flex flex-col items-center p-6 bg-card border-2 rounded-xl transition-all text-center gap-3",
                  frequency === 'MONTHLY' ? "border-primary shadow-lg scale-[1.02]" : "border-border hover:border-muted-foreground/30"
                )}
              >
                <div className={cn(
                  "h-10 w-10 rounded-lg flex items-center justify-center transition-colors",
                  frequency === 'MONTHLY' ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                )}>
                  <Calendar className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <div className="text-sm font-bold">Full Month</div>
                  <div className="text-[10px] text-muted-foreground leading-tight">Single value for the entire month</div>
                </div>
                {frequency === 'MONTHLY' && (
                  <div className="absolute top-2 right-2 h-4 w-4 bg-primary text-primary-foreground rounded-full flex items-center justify-center">
                    <Check className="h-2.5 w-2.5" />
                  </div>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-border bg-muted/10 flex items-center justify-end gap-3">
          <button 
            onClick={() => setCloningLetter(null)}
            className="px-4 py-2 text-sm font-bold text-muted-foreground hover:text-foreground transition-colors"
          >
            Cancel
          </button>
          <button 
            disabled={!frequency}
            onClick={onConfirm}
            className="px-6 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-bold shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:scale-100 disabled:shadow-none"
          >
            Clone & Configure Cycle
          </button>
        </div>
      </div>
    </div>
  );
}

function Check({ className }: { className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="3" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}
