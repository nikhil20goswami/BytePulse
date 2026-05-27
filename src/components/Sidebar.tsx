import { Link, useRouterState } from "@tanstack/react-router";
import { LayoutDashboard, LineChart, Bot, ScrollText, BellRing, Settings as Cog, Activity } from "lucide-react";
import { motion } from "framer-motion";

const nav = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/analytics", label: "Analytics", icon: LineChart },
  { to: "/assistant", label: "AI Assistant", icon: Bot },
  { to: "/logs", label: "Logs", icon: ScrollText },
  { to: "/alerts", label: "Alerts", icon: BellRing },
  { to: "/settings", label: "Settings", icon: Cog },
];

export function Sidebar() {
  const path = useRouterState({ select: (r) => r.location.pathname });
  return (
    <aside className="hidden md:flex w-60 shrink-0 flex-col gap-1 p-4 glass border-r border-glass-border min-h-screen sticky top-0">
      <div className="flex items-center gap-2 px-2 py-4 mb-4">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="size-9 rounded-lg gradient-primary grid place-items-center glow"
        >
          <Activity className="size-5 text-primary-foreground" />
        </motion.div>
        <div className="leading-tight">
          <div className="text-base font-bold text-gradient">BytePulse</div>
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground">AI Monitor</div>
        </div>
      </div>
      {nav.map((item) => {
        const Icon = item.icon;
        const active = path === item.to;
        return (
          <Link
            key={item.to}
            to={item.to}
            className={`group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all ${
              active
                ? "bg-primary/15 text-foreground"
                : "text-muted-foreground hover:bg-muted/40 hover:text-foreground"
            }`}
          >
            {active && (
              <motion.span
                layoutId="active-pill"
                className="absolute left-0 top-1/2 -translate-y-1/2 h-6 w-1 rounded-r bg-primary"
              />
            )}
            <Icon className="size-4" />
            <span>{item.label}</span>
          </Link>
        );
      })}
      <div className="mt-auto px-3 py-3 text-[10px] text-muted-foreground">
        <div className="flex items-center gap-2">
          <span className="size-1.5 rounded-full bg-success animate-pulse-glow" />
          Agent online
        </div>
      </div>
    </aside>
  );
}
