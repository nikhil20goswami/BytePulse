import { createFileRoute } from "@tanstack/react-router";
import { useStore } from "@/lib/store";
import { MetricCard } from "@/components/MetricCard";
import { Cpu, MemoryStick, HardDrive, Wifi, Activity, Zap, ShieldCheck, AlertTriangle } from "lucide-react";
import { ResponsiveContainer, LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, Legend } from "recharts";
import { motion } from "framer-motion";

export const Route = createFileRoute("/_app/")({
  head: () => ({
    meta: [
      { title: "Dashboard — BytePulse AI" },
      { name: "description", content: "Real-time CPU, memory, disk, and network monitoring with AI insights." },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { current, history, processes, alerts } = useStore();
  const series = (key: "cpu" | "mem" | "net" | "disk") => history.slice(-30).map((p) => ({ v: p[key] }));
  const chartData = history.slice(-60).map((p) => ({
    time: new Date(p.t).toLocaleTimeString([], { minute: "2-digit", second: "2-digit" }),
    CPU: +p.cpu.toFixed(1), Memory: +p.mem.toFixed(1), Network: +p.net.toFixed(1),
  }));
  const score = Math.max(0, Math.round(100 - current.cpu * 0.4 - current.mem * 0.3 - current.net * 0.15));
  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold">System Overview</h1>
          <p className="text-sm text-muted-foreground">Live telemetry updated every 2 seconds</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="size-1.5 rounded-full bg-success animate-pulse-glow" />
          Streaming
        </div>
      </header>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <MetricCard label="CPU" value={current.cpu} icon={Cpu} accent="primary" series={series("cpu")} sub="8 cores · 3.2 GHz" />
        <MetricCard label="Memory" value={current.mem} icon={MemoryStick} accent="violet" series={series("mem")} sub="16 GB total" />
        <MetricCard label="Disk" value={current.disk} icon={HardDrive} accent="cyan" series={series("disk")} sub="512 GB SSD" />
        <MetricCard label="Network" value={current.net} unit="Mbps" icon={Wifi} accent="success" series={series("net")} sub="eth0 · 1 Gbps" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="xl:col-span-2 glass rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold flex items-center gap-2"><Activity className="size-4 text-primary" /> Live Performance</h2>
            <div className="flex gap-3 text-[11px] text-muted-foreground">
              <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-primary" />CPU</span>
              <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-violet" />Memory</span>
              <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-success" />Network</span>
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ left: -20, right: 8, top: 5, bottom: 0 }}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                <XAxis dataKey="time" stroke="var(--muted-foreground)" fontSize={10} interval={Math.floor(chartData.length / 6)} />
                <YAxis stroke="var(--muted-foreground)" fontSize={10} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }}
                  labelStyle={{ color: "var(--muted-foreground)" }}
                />
                <Line type="monotone" dataKey="CPU" stroke="var(--primary)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="Memory" stroke="var(--violet)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="Network" stroke="var(--success)" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-xl p-5">
          <h2 className="font-semibold flex items-center gap-2 mb-3"><ShieldCheck className="size-4 text-success" /> AI Health Summary</h2>
          <div className="flex items-center gap-4">
            <div className="relative size-24">
              <svg viewBox="0 0 100 100" className="size-full -rotate-90">
                <circle cx="50" cy="50" r="42" stroke="var(--muted)" strokeWidth="10" fill="none" />
                <circle cx="50" cy="50" r="42" stroke="url(#scoreGrad)" strokeWidth="10" fill="none"
                  strokeDasharray={2 * Math.PI * 42} strokeDashoffset={2 * Math.PI * 42 * (1 - score / 100)} strokeLinecap="round" />
                <defs>
                  <linearGradient id="scoreGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="var(--primary)" />
                    <stop offset="100%" stopColor="var(--cyan)" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 grid place-items-center text-2xl font-bold">{score}</div>
            </div>
            <div className="text-sm leading-relaxed text-muted-foreground">
              {score > 75 && "System running smoothly. No critical bottlenecks detected."}
              {score <= 75 && score > 45 && "Moderate load. Watching CPU and memory trends."}
              {score <= 45 && "Sustained pressure detected. Review top processes."}
            </div>
          </div>
          <ul className="mt-4 space-y-2 text-xs">
            <li className="flex items-center gap-2"><Zap className="size-3 text-cyan" /> CPU trending {current.cpu > 60 ? "high" : "stable"}</li>
            <li className="flex items-center gap-2"><Zap className="size-3 text-violet" /> Memory headroom: {(100 - current.mem).toFixed(0)}%</li>
            <li className="flex items-center gap-2"><Zap className="size-3 text-success" /> Network within normal range</li>
          </ul>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 glass rounded-xl p-5">
          <h2 className="font-semibold mb-3">Top Processes</h2>
          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full text-sm">
              <thead className="text-xs text-muted-foreground">
                <tr className="text-left">
                  <th className="py-2 pr-3">PID</th>
                  <th className="py-2 pr-3">Process</th>
                  <th className="py-2 pr-3">User</th>
                  <th className="py-2 pr-3 text-right">CPU</th>
                  <th className="py-2 pr-3 text-right">Memory</th>
                  <th className="py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {processes.map((p) => (
                  <tr key={p.pid} className="border-t border-border hover:bg-muted/30">
                    <td className="py-2 pr-3 tabular-nums text-muted-foreground">{p.pid}</td>
                    <td className="py-2 pr-3 font-medium">{p.name}</td>
                    <td className="py-2 pr-3 text-muted-foreground">{p.user}</td>
                    <td className="py-2 pr-3 text-right tabular-nums">{p.cpu.toFixed(1)}%</td>
                    <td className="py-2 pr-3 text-right tabular-nums">{p.mem.toFixed(1)}%</td>
                    <td className="py-2 text-right">
                      <button
                        onClick={() => useStore.getState().killProcess(p.pid)}
                        className="text-xs px-2 py-1 rounded-md border border-destructive/40 text-destructive hover:bg-destructive/10"
                      >
                        Kill
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="glass rounded-xl p-5">
          <h2 className="font-semibold flex items-center gap-2 mb-3"><AlertTriangle className="size-4 text-warning" /> Current Alerts</h2>
          {alerts.length === 0 ? (
            <p className="text-sm text-muted-foreground">No active alerts. System healthy.</p>
          ) : (
            <ul className="space-y-2 max-h-72 overflow-auto scrollbar-thin pr-1">
              {alerts.slice(0, 8).map((a) => (
                <li key={a.id} className="text-xs p-2 rounded-md border border-border bg-muted/30">
                  <div className="flex items-center justify-between">
                    <span className={`uppercase font-semibold tracking-wider ${
                      a.level === "critical" ? "text-destructive" : a.level === "warning" ? "text-warning" : "text-muted-foreground"
                    }`}>{a.level}</span>
                    <span className="text-muted-foreground">{new Date(a.t).toLocaleTimeString()}</span>
                  </div>
                  <div className="mt-1">{a.message}</div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
