import { createFileRoute } from "@tanstack/react-router";
import { useStore } from "@/lib/store";
import { AlertTriangle, Cpu, MemoryStick, HardDrive, Wifi, Trash2 } from "lucide-react";
import { motion } from "framer-motion";

export const Route = createFileRoute("/_app/alerts")({
  head: () => ({ meta: [{ title: "Alerts — BytePulse AI" }, { name: "description", content: "Real-time alerts and severity indicators across system resources." }] }),
  component: Alerts,
});

const iconBySource = { cpu: Cpu, memory: MemoryStick, disk: HardDrive, network: Wifi, process: AlertTriangle } as const;

function Alerts() {
  const { alerts, clearAlerts } = useStore();
  const grouped = {
    critical: alerts.filter((a) => a.level === "critical"),
    warning: alerts.filter((a) => a.level === "warning"),
    info: alerts.filter((a) => a.level === "info"),
  };

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold">Alerts</h1>
          <p className="text-sm text-muted-foreground">{alerts.length} active · {grouped.critical.length} critical · {grouped.warning.length} warning</p>
        </div>
        <button onClick={clearAlerts} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/40 border border-border text-sm hover:bg-muted">
          <Trash2 className="size-4" /> Clear all
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {[
          { k: "critical", color: "var(--destructive)", count: grouped.critical.length },
          { k: "warning", color: "var(--warning)", count: grouped.warning.length },
          { k: "info", color: "var(--cyan)", count: grouped.info.length },
        ].map((g) => (
          <div key={g.k} className="glass rounded-xl p-4">
            <div className="text-xs uppercase tracking-wider text-muted-foreground">{g.k}</div>
            <div className="mt-1 text-3xl font-bold tabular-nums" style={{ color: g.color }}>{g.count}</div>
          </div>
        ))}
      </div>

      <div className="glass rounded-xl divide-y divide-border">
        {alerts.length === 0 && (
          <div className="p-10 text-center text-muted-foreground text-sm">
            🎉 No alerts. All systems nominal.
          </div>
        )}
        {alerts.map((a, idx) => {
          const Icon = iconBySource[a.source] ?? AlertTriangle;
          const color = a.level === "critical" ? "var(--destructive)" : a.level === "warning" ? "var(--warning)" : "var(--cyan)";
          return (
            <motion.div
              key={a.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: Math.min(idx * 0.02, 0.3) }}
              className="flex items-start gap-3 p-4"
            >
              <div className="size-9 rounded-lg grid place-items-center shrink-0"
                style={{ background: `color-mix(in oklab, ${color} 15%, transparent)` }}>
                <Icon className="size-4" style={{ color }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="uppercase text-[10px] font-bold tracking-widest" style={{ color }}>{a.level} · {a.source}</span>
                  <span className="text-xs text-muted-foreground">{new Date(a.t).toLocaleString()}</span>
                </div>
                <p className="text-sm mt-0.5">{a.message}</p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
