import { motion } from "framer-motion";
import { type LucideIcon } from "lucide-react";
import { ResponsiveContainer, AreaChart, Area } from "recharts";

type Props = {
  label: string;
  value: number;
  unit?: string;
  icon: LucideIcon;
  accent?: "primary" | "cyan" | "violet" | "success" | "warning" | "destructive";
  series?: { v: number }[];
  sub?: string;
};

const accentMap: Record<NonNullable<Props["accent"]>, string> = {
  primary: "var(--primary)",
  cyan: "var(--cyan)",
  violet: "var(--violet)",
  success: "var(--success)",
  warning: "var(--warning)",
  destructive: "var(--destructive)",
};

export function MetricCard({ label, value, unit = "%", icon: Icon, accent = "primary", series, sub }: Props) {
  const color = accentMap[accent];
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      className="glass rounded-xl p-4 relative overflow-hidden"
    >
      <div className="flex items-start justify-between">
        <div>
          <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
          <div className="mt-1 flex items-baseline gap-1">
            <span className="text-3xl font-bold tabular-nums" style={{ color }}>
              {value.toFixed(unit === "%" ? 1 : 0)}
            </span>
            <span className="text-sm text-muted-foreground">{unit}</span>
          </div>
          {sub && <div className="mt-0.5 text-[11px] text-muted-foreground">{sub}</div>}
        </div>
        <div
          className="size-10 rounded-lg grid place-items-center"
          style={{ background: `color-mix(in oklab, ${color} 18%, transparent)` }}
        >
          <Icon className="size-5" style={{ color }} />
        </div>
      </div>
      {series && series.length > 1 && (
        <div className="mt-3 h-14 -mx-1">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={series}>
              <defs>
                <linearGradient id={`g-${label}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity={0.5} />
                  <stop offset="100%" stopColor={color} stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area type="monotone" dataKey="v" stroke={color} strokeWidth={2} fill={`url(#g-${label})`} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </motion.div>
  );
}
