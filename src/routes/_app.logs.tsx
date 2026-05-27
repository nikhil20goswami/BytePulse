import { createFileRoute } from "@tanstack/react-router";
import { useStore } from "@/lib/store";
import { useMemo, useState } from "react";
import { Download, Search } from "lucide-react";

export const Route = createFileRoute("/_app/logs")({
  head: () => ({ meta: [{ title: "Logs — BytePulse AI" }, { name: "description", content: "Historical system event logs with search and export." }] }),
  component: Logs,
});

function Logs() {
  const logs = useStore((s) => s.logs);
  const [q, setQ] = useState("");
  const [level, setLevel] = useState<"all" | "info" | "warn" | "error">("all");

  const filtered = useMemo(() => logs.filter((l) =>
    (level === "all" || l.level === level) &&
    (q === "" || l.message.toLowerCase().includes(q.toLowerCase()) || l.source.toLowerCase().includes(q.toLowerCase()))
  ), [logs, q, level]);

  const exportCSV = () => {
    const rows = [["time", "level", "source", "message"], ...filtered.map((l) => [new Date(l.t).toISOString(), l.level, l.source, `"${l.message.replace(/"/g, '""')}"`])];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a"); a.href = url; a.download = `bytepulse-logs-${Date.now()}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <header className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold">System Logs</h1>
          <p className="text-sm text-muted-foreground">{filtered.length} of {logs.length} entries</p>
        </div>
        <button onClick={exportCSV} className="flex items-center gap-2 px-3 py-2 rounded-lg gradient-primary text-primary-foreground text-sm font-medium">
          <Download className="size-4" /> Export
        </button>
      </header>

      <div className="glass rounded-xl p-4 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search messages or sources…"
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-muted/40 border border-border text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>
        <div className="flex bg-muted/40 border border-border rounded-lg p-0.5 text-xs">
          {(["all", "info", "warn", "error"] as const).map((l) => (
            <button key={l} onClick={() => setLevel(l)}
              className={`px-3 py-1.5 rounded-md capitalize ${level === l ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>
              {l}
            </button>
          ))}
        </div>
      </div>

      <div className="glass rounded-xl overflow-hidden">
        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground bg-muted/30">
              <tr className="text-left">
                <th className="py-2 px-4">Time</th>
                <th className="py-2 px-4">Level</th>
                <th className="py-2 px-4">Source</th>
                <th className="py-2 px-4">Message</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((l) => (
                <tr key={l.id} className="border-t border-border hover:bg-muted/20">
                  <td className="py-2 px-4 text-muted-foreground tabular-nums whitespace-nowrap">{new Date(l.t).toLocaleString()}</td>
                  <td className="py-2 px-4">
                    <span className={`text-[10px] uppercase px-2 py-0.5 rounded font-bold ${
                      l.level === "error" ? "bg-destructive/15 text-destructive" :
                      l.level === "warn" ? "bg-warning/15 text-warning" : "bg-muted text-muted-foreground"
                    }`}>{l.level}</span>
                  </td>
                  <td className="py-2 px-4 text-muted-foreground">{l.source}</td>
                  <td className="py-2 px-4">{l.message}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={4} className="py-10 text-center text-muted-foreground">No matching logs.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
