import { Outlet, Link } from "@tanstack/react-router";
import { createFileRoute } from "@tanstack/react-router";
import { Sidebar } from "@/components/Sidebar";
import { Topbar } from "@/components/Topbar";
import { useStore } from "@/lib/store";
import { useEffect } from "react";
import { LayoutDashboard, LineChart, Bot, ScrollText, BellRing, Settings as Cog } from "lucide-react";

export const Route = createFileRoute("/_app")({ component: AppLayout });

function AppLayout() {
  const start = useStore((s) => s.start);
  useEffect(() => { start(); }, [start]);
  return (
    <div className="flex min-h-screen w-full">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar />
        <main className="flex-1 p-4 md:p-6">
          <Outlet />
        </main>
        <MobileNav />
      </div>
    </div>
  );
}

function MobileNav() {
  const nav = [
    { to: "/", icon: LayoutDashboard },
    { to: "/analytics", icon: LineChart },
    { to: "/assistant", icon: Bot },
    { to: "/logs", icon: ScrollText },
    { to: "/alerts", icon: BellRing },
    { to: "/settings", icon: Cog },
  ];
  return (
    <nav className="md:hidden glass border-t border-glass-border sticky bottom-0 flex justify-around p-2">
      {nav.map((n) => {
        const I = n.icon;
        return (
          <Link key={n.to} to={n.to} className="p-2 rounded-lg text-muted-foreground [&.active]:text-primary" activeOptions={{ exact: true }}>
            <I className="size-5" />
          </Link>
        );
      })}
    </nav>
  );
}
