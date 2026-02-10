"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  Shield,
  LayoutDashboard,
  Cpu,
  ScrollText,
  FileKey2,
  Network,
  ShieldAlert,
} from "lucide-react";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/devices", label: "Devices", icon: Cpu },
  { href: "/policies", label: "Policies", icon: FileKey2 },
  { href: "/logs", label: "Access Logs", icon: ScrollText },
  { href: "/network", label: "Network Map", icon: Network },
  { href: "/simulate", label: "Simulate", icon: ShieldAlert },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <aside className="hidden md:flex w-64 flex-col border-r bg-card">
        <div className="flex items-center gap-2 px-6 py-5 border-b">
          <Shield className="h-7 w-7 text-emerald-500" />
          <div>
            <h1 className="text-base font-bold leading-tight">ZT-IoT Guard</h1>
            <p className="text-[11px] text-muted-foreground">Zero-Trust Access Control</p>
          </div>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="px-4 py-4 border-t">
          <div className="rounded-lg bg-emerald-500/10 px-3 py-3">
            <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">Zero-Trust Model</p>
            <p className="text-[11px] text-muted-foreground mt-1">
              Never trust, always verify. All devices must be authenticated and authorized.
            </p>
          </div>
        </div>
      </aside>

      {/* Mobile header */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex md:hidden items-center gap-2 border-b px-4 py-3">
          <Shield className="h-5 w-5 text-emerald-500" />
          <span className="font-bold text-sm">ZT-IoT Guard</span>
          <div className="flex-1" />
          <nav className="flex gap-1">
            {navItems.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "p-2 rounded-md",
                    active ? "bg-emerald-500/10 text-emerald-600" : "text-muted-foreground"
                  )}
                  title={item.label}
                >
                  <item.icon className="h-4 w-4" />
                </Link>
              );
            })}
          </nav>
        </header>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
