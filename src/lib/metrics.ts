// Simulated system metrics — realistic, drifting time-series.
// Browsers and edge runtimes cannot read host OS stats, so we
// synthesise plausible data that behaves like a real machine.

export type MetricPoint = { t: number; cpu: number; mem: number; net: number; disk: number };
export type ProcInfo = { pid: number; name: string; cpu: number; mem: number; user: string };
export type AlertItem = {
  id: string;
  level: "info" | "warning" | "critical";
  source: "cpu" | "memory" | "disk" | "network" | "process";
  message: string;
  t: number;
};
export type LogEntry = {
  id: string;
  t: number;
  level: "info" | "warn" | "error";
  source: string;
  message: string;
};

const PROC_NAMES = [
  "chrome.exe", "node", "python3", "code", "Docker", "postgres",
  "Slack", "Spotify", "ssh-agent", "WindowServer", "systemd",
  "kernel_task", "ollama", "vite", "BytePulseAgent",
];
const USERS = ["root", "system", "you", "daemon"];

let _state = {
  cpu: 22, mem: 48, net: 12, disk: 61,
  cpuTrend: 0, memTrend: 0,
};

const clamp = (v: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, v));
const noise = (a: number) => (Math.random() - 0.5) * a;

export function nextTick(): MetricPoint {
  // occasional spikes
  if (Math.random() < 0.04) _state.cpuTrend += (Math.random() - 0.3) * 25;
  if (Math.random() < 0.03) _state.memTrend += (Math.random() - 0.4) * 10;
  _state.cpuTrend *= 0.85;
  _state.memTrend *= 0.92;

  _state.cpu = clamp(_state.cpu + _state.cpuTrend * 0.4 + noise(4));
  _state.mem = clamp(_state.mem + _state.memTrend * 0.3 + noise(1.5));
  _state.net = clamp(Math.abs(_state.net + noise(8) + (Math.random() < 0.1 ? Math.random() * 30 : 0)), 0, 100);
  _state.disk = clamp(_state.disk + noise(0.3));
  return { t: Date.now(), cpu: _state.cpu, mem: _state.mem, net: _state.net, disk: _state.disk };
}

export function snapshot() {
  return { ..._state };
}

export function generateProcesses(n = 8): ProcInfo[] {
  return Array.from({ length: n }, (_, i) => {
    const name = PROC_NAMES[(i + Math.floor(Date.now() / 2000)) % PROC_NAMES.length];
    return {
      pid: 1000 + ((i * 137 + Math.floor(Date.now() / 4000)) % 60000),
      name,
      cpu: clamp(Math.random() * (_state.cpu * 0.6 + 5), 0, 100),
      mem: clamp(Math.random() * (_state.mem * 0.4 + 3), 0, 100),
      user: USERS[i % USERS.length],
    };
  }).sort((a, b) => b.cpu - a.cpu);
}

const BOOT_TIME = Date.now() - 1000 * 60 * 60 * 7 - 1000 * 60 * 23;
export function uptime() {
  const s = Math.floor((Date.now() - BOOT_TIME) / 1000);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `${d}d ${h}h ${m}m`;
}

let _alertId = 0;
export function maybeAlert(p: MetricPoint): AlertItem | null {
  if (p.cpu > 85) return { id: `a${++_alertId}`, level: "critical", source: "cpu", message: `CPU usage at ${p.cpu.toFixed(0)}% — sustained high load detected.`, t: p.t };
  if (p.mem > 88) return { id: `a${++_alertId}`, level: "critical", source: "memory", message: `Memory at ${p.mem.toFixed(0)}% — risk of swap pressure.`, t: p.t };
  if (p.net > 80) return { id: `a${++_alertId}`, level: "warning", source: "network", message: `Network bandwidth spike: ${p.net.toFixed(0)} Mbps.`, t: p.t };
  if (p.cpu > 70 && Math.random() < 0.3) return { id: `a${++_alertId}`, level: "warning", source: "cpu", message: `Elevated CPU: ${p.cpu.toFixed(0)}%.`, t: p.t };
  if (p.disk > 90) return { id: `a${++_alertId}`, level: "warning", source: "disk", message: `Disk usage above 90%.`, t: p.t };
  return null;
}

export function seedHistory(points = 60): MetricPoint[] {
  const out: MetricPoint[] = [];
  for (let i = points; i > 0; i--) {
    const p = nextTick();
    out.push({ ...p, t: Date.now() - i * 2000 });
  }
  return out;
}

export function seedLogs(n = 40): LogEntry[] {
  const sources = ["kernel", "network", "scheduler", "ai_engine", "monitor", "auth"];
  const messages = [
    "Process started successfully",
    "Network interface eth0 link up",
    "AI engine completed health analysis",
    "Threshold check passed",
    "Garbage collection cycle completed",
    "Disk write latency normal",
    "User session refreshed",
    "Background snapshot stored",
  ];
  return Array.from({ length: n }, (_, i) => ({
    id: `log-${i}`,
    t: Date.now() - i * 60_000 * Math.random() * 5,
    level: (["info", "info", "info", "warn", "error"] as const)[Math.floor(Math.random() * 5)],
    source: sources[i % sources.length],
    message: messages[i % messages.length],
  })).sort((a, b) => b.t - a.t);
}
