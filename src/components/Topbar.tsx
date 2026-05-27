import { Bell, Search } from "lucide-react";
import { useStore } from "@/lib/store";
import { uptime } from "@/lib/metrics";
import { useEffect, useState } from "react";

export function Topbar() {
  const alerts = useStore((s) => s.alerts);
  const current = useStore((s) => s.current);
  const [up, setUp] = useState(uptime());
  useEffect(() => {
    const i = setInterval(() => setUp(uptime()), 30000);
    return () => clearInterval(i);
  }, []);
  const score = Math.max(0, Math.round(100 - current.cpu * 0.4 - current.mem * 0.3 - current.net * 0.15));
  return (
    <header className="glass sticky top-0 z-10 flex items-center gap-3 px-4 md:px-6 py-3 border-b border-glass-border">
      <div className="md:hidden text-gradient font-bold">BytePulse</div>
      <div className="hidden md:flex items-center gap-2 flex-1 max-w-md">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <input
            placeholder="Search processes, alerts, logs…"
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-muted/40 border border-border text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      </div>
      <div className="ml-auto flex items-center gap-2 md:gap-4">
        <div className="hidden sm:flex items-center gap-2 text-xs text-muted-foreground">
          <span className="size-1.5 rounded-full bg-success animate-pulse-glow" /> Uptime {up}
        </div>
        <div className="px-3 py-1.5 rounded-lg bg-muted/40 border border-border text-xs">
          <span className="text-muted-foreground">Health </span>
          <span className={`font-semibold ${score > 70 ? "text-success" : score > 40 ? "text-warning" : "text-destructive"}`}>
            {score}
          </span>
        </div>
        <button className="relative grid place-items-center size-9 rounded-lg bg-muted/40 border border-border hover:bg-muted">
          <Bell className="size-4" />
          {alerts.length > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-destructive text-[10px] font-bold grid place-items-center text-destructive-foreground">
              {alerts.length > 99 ? "99+" : alerts.length}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
