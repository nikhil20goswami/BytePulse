import { createFileRoute } from "@tanstack/react-router";
import { useStore } from "@/lib/store";
import { useMemo, useState } from "react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar, PieChart, Pie, Cell, Legend } from "recharts";
import { Download } from "lucide-react";

export const Route = createFileRoute("/_app/analytics")({
  head: () => ({ meta: [{ title: "Analytics — BytePulse AI" }, { name: "description", content: "Historical CPU, memory, network, and disk analytics." }] }),
  component: Analytics,
});

const RANGES = [
  { label: "5m", n: 30 },
  { label: "15m", n: 60 },
  { label: "1h", n: 120 },
  { label: "All", n: 9999 },
];

function Analytics() {
  const { history, processes } = useStore();
  const [range, setRange] = useState(RANGES[2]);
  const data = useMemo(() => history.slice(-range.n).map((p) => ({
    time: new Date(p.t).toLocaleTimeString([], { minute: "2-digit", second: "2-digit" }),
    cpu: +p.cpu.toFixed(1), mem: +p.mem.toFixed(1), net: +p.net.toFixed(1), disk: +p.disk.toFixed(1),
  })), [history, range]);

  const procData = processes.slice(0, 6).map((p) => ({ name: p.name.slice(0, 12), cpu: +p.cpu.toFixed(1), mem: +p.mem.toFixed(1) }));
  const current = history.at(-1) ?? { cpu: 0, mem: 0, net: 0, disk: 0 };
  const pieData = [
    { name: "CPU", value: current.cpu, color: "var(--primary)" },
    { name: "Memory", value: current.mem, color: "var(--violet)" },
    { name: "Disk", value: current.disk, color: "var(--cyan)" },
    { name: "Network", value: current.net, color: "var(--success)" },
  ];

  const downloadCSV = () => {
    const rows = [["time", "cpu", "mem", "net", "disk"], ...data.map((d) => [d.time, d.cpu, d.mem, d.net, d.disk])];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a"); a.href = url; a.download = `bytepulse-report-${Date.now()}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Analytics</h1>
          <p className="text-sm text-muted-foreground">Historical resource trends and process statistics</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex bg-muted/40 border border-border rounded-lg p-0.5 text-xs">
            {RANGES.map((r) => (
              <button key={r.label} onClick={() => setRange(r)}
                className={`px-3 py-1.5 rounded-md transition ${range.label === r.label ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
                {r.label}
              </button>
            ))}
          </div>
          <button onClick={downloadCSV} className="flex items-center gap-2 px-3 py-2 rounded-lg gradient-primary text-primary-foreground text-sm font-medium hover:opacity-90">
            <Download className="size-4" /> CSV
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {[
          { key: "cpu", label: "CPU Trend", color: "var(--primary)" },
          { key: "mem", label: "Memory Trend", color: "var(--violet)" },
          { key: "net", label: "Network Activity", color: "var(--success)" },
          { key: "disk", label: "Disk Usage", color: "var(--cyan)" },
        ].map((m) => (
          <div key={m.key} className="glass rounded-xl p-5">
            <h2 className="font-semibold mb-3">{m.label}</h2>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data} margin={{ left: -20, right: 8, top: 5, bottom: 0 }}>
                  <defs>
                    <linearGradient id={`grad-${m.key}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={m.color} stopOpacity={0.5} />
                      <stop offset="100%" stopColor={m.color} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                  <XAxis dataKey="time" stroke="var(--muted-foreground)" fontSize={10} interval={Math.floor(data.length / 6)} />
                  <YAxis stroke="var(--muted-foreground)" fontSize={10} />
                  <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                  <Area type="monotone" dataKey={m.key} stroke={m.color} strokeWidth={2} fill={`url(#grad-${m.key})`} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="glass rounded-xl p-5">
          <h2 className="font-semibold mb-3">Process Statistics (top CPU)</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={procData} margin={{ left: -20, right: 8 }}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={10} />
                <YAxis stroke="var(--muted-foreground)" fontSize={10} />
                <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="cpu" fill="var(--primary)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="mem" fill="var(--violet)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="glass rounded-xl p-5">
          <h2 className="font-semibold mb-3">Current Distribution</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} dataKey="value" innerRadius={50} outerRadius={90} paddingAngle={4}>
                  {pieData.map((d, i) => (<Cell key={i} fill={d.color} stroke="var(--background)" strokeWidth={2} />))}
                </Pie>
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
