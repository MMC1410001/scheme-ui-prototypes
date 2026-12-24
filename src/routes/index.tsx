import { createFileRoute, Link } from "@tanstack/react-router";
import { useScheme } from "@/lib/scheme-store";
import { 
  Plus, 
  FileText, 
  Clock, 
  Search, 
  LayoutDashboard, 
  Settings, 
  Bell, 
  MoreVertical,
  ArrowUpRight,
  Copy
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import { CloneModal } from "@/components/scheme/CloneModal";

export const Route = createFileRoute("/")({
  component: Dashboard,
});

function Dashboard() {
  const { letters, setCloningLetter, setActiveLetter } = useScheme();

  return (
    <div className="min-h-screen bg-background flex overflow-hidden">
      {/* App Sidebar */}
      <aside className="w-64 border-r border-border bg-card/50 backdrop-blur-xl flex flex-col p-4 shrink-0">
        <div className="flex items-center gap-3 px-3 py-4 mb-8">
          <div className="h-9 w-9 rounded-xl bg-primary text-primary-foreground flex items-center justify-center font-bold text-lg shadow-lg shadow-primary/20">
            BO
          </div>
          <div>
            <div className="text-sm font-bold tracking-tight">Acme Paints</div>
            <div className="text-[10px] text-muted-foreground font-semibold uppercase tracking-widest">HO Maker</div>
          </div>
        </div>

        <nav className="flex-1 space-y-1">
          <NavItem icon={<LayoutDashboard className="h-4 w-4" />} label="Dashboard" active />
          <NavItem icon={<FileText className="h-4 w-4" />} label="Scheme Letters" />
          <NavItem icon={<Clock className="h-4 w-4" />} label="History" />
          <NavItem icon={<Settings className="h-4 w-4" />} label="Settings" />
        </nav>

        <div className="mt-auto p-3 rounded-xl bg-muted/40 border border-border">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-primary to-accent" />
            <div className="flex-1 min-w-0">
              <div className="text-[12px] font-bold truncate">Aarav Sharma</div>
              <div className="text-[10px] text-muted-foreground truncate">National Head</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-auto bg-muted/10">
        <header className="h-16 border-b border-border bg-background/50 backdrop-blur-md flex items-center justify-between px-8 sticky top-0 z-10">
          <div className="relative w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input 
              placeholder="Search scheme letters..."
              className="w-full h-10 bg-muted/50 border-none rounded-full pl-10 pr-4 text-sm focus:ring-2 focus:ring-primary/20 transition-all"
            />
          </div>
          <div className="flex items-center gap-4">
            <button className="p-2.5 bg-muted/50 rounded-full hover:bg-muted transition-colors relative">
              <Bell className="h-5 w-5 text-muted-foreground" />
            </button>
            <button className="h-10 px-4 rounded-full bg-primary text-primary-foreground font-bold text-sm shadow-lg shadow-primary/20 transition-all flex items-center gap-2">
              <Plus className="h-4 w-4" /> New Scheme
            </button>
          </div>
        </header>

        <div className="p-8 max-w-6xl mx-auto w-full space-y-10">
          <div className="flex items-end justify-between">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-foreground">Scheme Management</h1>
              <p className="text-muted-foreground mt-1">Manage and clone scheme letters for your monthly billing cycles.</p>
            </div>
            <button 
              onClick={() => setCloningLetter(letters[0]?.id)}
              className="px-4 py-2 rounded-lg border border-border bg-card text-[13px] font-bold hover:bg-muted transition-colors flex items-center gap-2"
            >
              <Copy className="h-4 w-4" /> Clone Latest Cycle
            </button>
          </div>

          <div className="grid grid-cols-4 gap-4">
            <StatCard label="Total Letters" value={letters.length.toString()} sub="Across all cycles" />
            <StatCard label="Drafts" value={letters.filter(l => l.status === "DRAFT").length.toString()} color="primary" />
            <StatCard label="Published" value={letters.filter(l => l.status === "PUBLISHED").length.toString()} />
            <StatCard label="Regions" value="28" sub="National Scope" />
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-foreground">Available Scheme Cycles</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {letters.map((letter) => (
                <div key={letter.id} className="group relative flex flex-col p-6 rounded-2xl border border-border bg-card/40 hover:bg-card hover:shadow-xl transition-all">
                  <div className="flex items-start justify-between mb-4">
                    <div className="h-10 w-10 rounded-xl bg-muted flex items-center justify-center text-muted-foreground group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={(e) => {
                          e.preventDefault();
                          setCloningLetter(letter.id);
                        }}
                        className="p-1.5 rounded-md hover:bg-primary/10 text-muted-foreground hover:text-primary transition-colors tooltip"
                        title="Clone this letter"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                      <span className={cn(
                        "px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase",
                        letter.status === "DRAFT" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                      )}>
                        {letter.status}
                      </span>
                    </div>
                  </div>
                  
                  <div className="space-y-1 mb-6">
                    <h3 className="font-bold text-foreground group-hover:text-primary transition-colors">Scheme - {letter.cycle}</h3>
                    <p className="text-[12px] text-muted-foreground">
                      Updated {formatDistanceToNow(new Date(letter.updatedAt))} ago
                    </p>
                  </div>

                  <div className="mt-auto flex items-center justify-between">
                    <div className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest">{letter.rows.length} Products</div>
                    <Link 
                      to="/scheme/" 
                      onClick={() => setActiveLetter(letter.id)}
                      className="inline-flex items-center gap-1.5 text-[12px] font-bold text-primary hover:gap-2 transition-all"
                    >
                      Open Editor <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
      <CloneModal />
    </div>
  );
}

function NavItem({ icon, label, active = false }: any) {
  return (
    <button className={cn(
      "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all",
      active ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" : "text-muted-foreground hover:bg-muted hover:text-foreground"
    )}>{icon}{label}</button>
  );
}

function StatCard({ label, value, sub, color }: any) {
  return (
    <div className="bg-card/50 backdrop-blur-sm border border-border p-5 rounded-2xl space-y-1 shadow-sm">
      <div className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">{label}</div>
      <div className={cn("text-3xl font-black", color === "primary" ? "text-primary" : "text-foreground")}>{value}</div>
      {sub && <div className="text-[11px] text-muted-foreground font-medium">{sub}</div>}
    </div>
  );
}
