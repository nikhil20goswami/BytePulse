import { createFileRoute } from "@tanstack/react-router";
import { useStore } from "@/lib/store";
import { Save } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/_app/settings")({
  head: () => ({ meta: [{ title: "Settings — BytePulse AI" }, { name: "description", content: "Configure thresholds, refresh interval, and AI model." }] }),
  component: SettingsPage,
});

const MODELS = [
  "google/gemini-3-flash-preview",
  "google/gemini-2.5-flash",
  "google/gemini-2.5-pro",
  "openai/gpt-5-mini",
  "openai/gpt-5",
];

function SettingsPage() {
  const { settings, setSettings } = useStore();
  const [local, setLocal] = useState(settings);
  const [saved, setSaved] = useState(false);

  const save = () => { setSettings(local); setSaved(true); setTimeout(() => setSaved(false), 1500); };

  const Field = ({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) => (
    <label className="block">
      <div className="text-sm font-medium mb-1">{label}</div>
      {children}
      {hint && <div className="text-xs text-muted-foreground mt-1">{hint}</div>}
    </label>
  );

  return (
    <div className="max-w-3xl space-y-6">
      <header>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-sm text-muted-foreground">Tune thresholds, refresh cadence, and AI behavior</p>
      </header>

      <section className="glass rounded-xl p-6 space-y-5">
        <h2 className="font-semibold">Monitoring</h2>
        <Field label={`Refresh interval: ${local.refreshMs} ms`} hint="How often metrics update on the dashboard">
          <input type="range" min={500} max={5000} step={250} value={local.refreshMs}
            onChange={(e) => setLocal({ ...local, refreshMs: Number(e.target.value) })}
            className="w-full accent-primary" />
        </Field>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Field label="CPU threshold (%)">
            <input type="number" min={1} max={100} value={local.cpuThreshold}
              onChange={(e) => setLocal({ ...local, cpuThreshold: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-lg bg-muted/40 border border-border focus:outline-none focus:ring-2 focus:ring-ring" />
          </Field>
          <Field label="Memory threshold (%)">
            <input type="number" min={1} max={100} value={local.memThreshold}
              onChange={(e) => setLocal({ ...local, memThreshold: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-lg bg-muted/40 border border-border focus:outline-none focus:ring-2 focus:ring-ring" />
          </Field>
          <Field label="Disk threshold (%)">
            <input type="number" min={1} max={100} value={local.diskThreshold}
              onChange={(e) => setLocal({ ...local, diskThreshold: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-lg bg-muted/40 border border-border focus:outline-none focus:ring-2 focus:ring-ring" />
          </Field>
        </div>
      </section>

      <section className="glass rounded-xl p-6 space-y-5">
        <h2 className="font-semibold">AI Assistant</h2>
        <Field label="Model" hint="Powered by Lovable AI Gateway">
          <select value={local.aiModel} onChange={(e) => setLocal({ ...local, aiModel: e.target.value })}
            className="w-full px-3 py-2 rounded-lg bg-muted/40 border border-border focus:outline-none focus:ring-2 focus:ring-ring">
            {MODELS.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </Field>
      </section>

      <section className="glass rounded-xl p-6">
        <h2 className="font-semibold mb-3">Theme</h2>
        <p className="text-sm text-muted-foreground">BytePulse uses a dark futuristic theme with violet and cyan accents. Theme switching coming soon.</p>
      </section>

      <div className="flex items-center gap-3">
        <button onClick={save} className="flex items-center gap-2 px-4 py-2 rounded-lg gradient-primary text-primary-foreground text-sm font-medium">
          <Save className="size-4" /> Save changes
        </button>
        {saved && <span className="text-sm text-success">Saved ✓</span>}
      </div>
    </div>
  );
}
