import { create } from "zustand";
import { type MetricPoint, type AlertItem, type LogEntry, nextTick, maybeAlert, seedHistory, seedLogs, generateProcesses, type ProcInfo } from "./metrics";

type Settings = {
  refreshMs: number;
  cpuThreshold: number;
  memThreshold: number;
  diskThreshold: number;
  aiModel: string;
};

type S = {
  history: MetricPoint[];
  current: MetricPoint;
  processes: ProcInfo[];
  alerts: AlertItem[];
  logs: LogEntry[];
  settings: Settings;
  started: boolean;
  start: () => void;
  setSettings: (s: Partial<Settings>) => void;
  killProcess: (pid: number) => void;
  clearAlerts: () => void;
};

let interval: number | null = null;

export const useStore = create<S>((set, get) => ({
  history: seedHistory(60),
  current: { t: Date.now(), cpu: 22, mem: 48, net: 12, disk: 61 },
  processes: generateProcesses(8),
  alerts: [],
  logs: seedLogs(50),
  settings: { refreshMs: 2000, cpuThreshold: 85, memThreshold: 88, diskThreshold: 90, aiModel: "google/gemini-3-flash-preview" },
  started: false,
  start: () => {
    if (get().started || typeof window === "undefined") return;
    set({ started: true });
    const tick = () => {
      const p = nextTick();
      const hist = [...get().history, p].slice(-180);
      const procs = generateProcesses(8);
      const a = maybeAlert(p);
      set({
        current: p,
        history: hist,
        processes: procs,
        alerts: a ? [a, ...get().alerts].slice(0, 100) : get().alerts,
      });
    };
    interval = window.setInterval(tick, get().settings.refreshMs);
  },
  setSettings: (s) => {
    set({ settings: { ...get().settings, ...s } });
    if (s.refreshMs && interval) {
      clearInterval(interval);
      interval = window.setInterval(() => {
        const p = nextTick();
        const hist = [...get().history, p].slice(-180);
        const a = maybeAlert(p);
        set({ current: p, history: hist, processes: generateProcesses(8), alerts: a ? [a, ...get().alerts].slice(0, 100) : get().alerts });
      }, s.refreshMs);
    }
  },
  killProcess: (pid) => set({ processes: get().processes.filter((p) => p.pid !== pid) }),
  clearAlerts: () => set({ alerts: [] }),
}));
