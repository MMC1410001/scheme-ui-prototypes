import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SchemeSidebar } from "@/components/scheme/SchemeSidebar";
import { SchemeGrid } from "@/components/scheme/SchemeGrid";
import { LiveDelta } from "@/components/scheme/LiveDelta";
import { EditRowModal } from "@/components/scheme/EditRowModal";
import { PreviewModal } from "@/components/scheme/PreviewModal";
import { useScheme } from "@/lib/scheme-store";
import { Save, Eye, CheckCircle2, ChevronLeft, Share2, Download, Mail } from "lucide-react";

export const Route = createFileRoute("/scheme/")({
  component: SchemeEditor,
});

function SchemeEditor() {
  const { changes, letters, activeLetterId } = useScheme();
  const letter = letters.find(l => l.id === activeLetterId);
  const cycle = letter?.cycle || "N/A";
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  return (
    <div className="h-screen flex flex-col bg-background text-foreground overflow-hidden">
      {/* Top bar */}
      <header className="h-14 border-b border-border bg-card/50 backdrop-blur-md flex items-center justify-between px-6 shrink-0 z-20">
        <div className="flex items-center gap-4 min-w-0">
          <Link 
            to="/" 
            className="p-2 hover:bg-muted rounded-full transition-colors text-muted-foreground hover:text-foreground shrink-0"
          >
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div className="h-8 w-[1px] bg-border mx-1 shrink-0" />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-[14px] font-bold tracking-tight text-foreground truncate">Scheme Letter Generator</h1>
              <span className="inline-flex items-center rounded-full bg-primary/10 px-2 py-0.5 text-[9px] font-bold text-primary uppercase tracking-wide shrink-0">
                Draft
              </span>
            </div>
            <div className="text-[10px] text-muted-foreground font-medium truncate">
              Cycle: <span className="text-foreground/80 font-bold">{cycle}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {changes.length > 0 && (
            <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-primary/5 border border-primary/10 text-[10px] font-bold text-primary mr-2">
              <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
              {changes.length} Changes
            </div>
          )}
          
          <div className="flex items-center gap-1 p-1 bg-muted/30 rounded-lg border border-border/50">
            <Link 
              to="/scheme/email"
              className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[11px] font-bold text-primary hover:bg-primary/10 transition-all"
            >
              <Mail className="h-4 w-4" /> Email
            </Link>
            <div className="h-4 w-[1px] bg-border mx-1" />
            <button 
              onClick={() => setIsPreviewOpen(true)}
              className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-bold text-muted-foreground hover:text-foreground transition-all"
            >
              <Eye className="h-4 w-4" />
            </button>
            <button className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-bold text-muted-foreground hover:text-foreground transition-all">
              <Share2 className="h-4 w-4" />
            </button>
            <button className="flex items-center gap-2 rounded-md bg-primary text-primary-foreground px-4 py-1.5 text-[11px] font-bold hover:bg-primary/90 shadow-lg shadow-primary/20 transition-all ml-1">
              <Download className="h-4 w-4" /> Export PDF
            </button>
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex-1 flex min-h-0 bg-muted/20">
        <SchemeSidebar />
        <main className="flex-1 flex flex-col min-w-0 bg-background/40 backdrop-blur-sm m-2 rounded-xl border border-border overflow-hidden shadow-inner">
          <SchemeGrid />
        </main>
        <aside className="w-80 shrink-0 m-2 ml-0 overflow-hidden">
          <LiveDelta />
        </aside>
      </div>

      <EditRowModal />
      <PreviewModal open={isPreviewOpen} onClose={() => setIsPreviewOpen(false)} />
    </div>
  );
}
