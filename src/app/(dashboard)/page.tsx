"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from "recharts";
import { Shield, Cpu, ScrollText, ShieldCheck, ShieldX, Activity } from "lucide-react";

interface Stats {
  totalDevices: number;
  online: number;
  quarantined: number;
  trusted: number;
  restricted: number;
  untrusted: number;
  totalLogs: number;
  allowed: number;
  denied: number;
  activePolicies: number;
  zones: Record<string, number>;
  hourly: { hour: string; allowed: number; denied: number }[];
  typeDistribution: { type: string; count: number }[];
}

const COLORS = ["#10b981", "#f59e0b", "#ef4444", "#6366f1", "#8b5cf6", "#ec4899", "#14b8a6"];

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    fetch("/api/stats").then(r => r.json()).then(setStats);
  }, []);

  if (!stats) {
    return <div className="flex items-center justify-center h-64 text-muted-foreground">Loading dashboard...</div>;
  }

  const statCards = [
    { label: "Total Devices", value: stats.totalDevices, icon: Cpu, color: "text-blue-500" },
    { label: "Online", value: stats.online, icon: Activity, color: "text-emerald-500" },
    { label: "Quarantined", value: stats.quarantined, icon: ShieldX, color: "text-red-500" },
    { label: "Active Policies", value: stats.activePolicies, icon: Shield, color: "text-violet-500" },
    { label: "Allowed Requests", value: stats.allowed, icon: ShieldCheck, color: "text-emerald-500" },
    { label: "Denied Requests", value: stats.denied, icon: ShieldX, color: "text-red-500" },
  ];

  const trustData = [
    { name: "Trusted", value: stats.trusted, color: "#10b981" },
    { name: "Restricted", value: stats.restricted, color: "#f59e0b" },
    { name: "Untrusted", value: stats.untrusted, color: "#ef4444" },
  ];

  const zoneData = Object.entries(stats.zones).map(([zone, count]) => ({ zone, count }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Zero-Trust IoT Network Access Control — Campus Overview
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {statCards.map((s) => (
          <Card key={s.label} className="py-4">
            <CardContent className="flex flex-col items-center gap-1 px-4">
              <s.icon className={`h-5 w-5 ${s.color}`} />
              <span className="text-2xl font-bold">{s.value}</span>
              <span className="text-[11px] text-muted-foreground text-center">{s.label}</span>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Hourly access chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <ScrollText className="h-4 w-4" />
              Access Requests (Last 24h)
            </CardTitle>
            <CardDescription>Allowed vs denied per hour</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={stats.hourly}>
                <XAxis dataKey="hour" tick={{ fontSize: 10 }} interval={2} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="allowed" fill="#10b981" radius={[2, 2, 0, 0]} name="Allowed" />
                <Bar dataKey="denied" fill="#ef4444" radius={[2, 2, 0, 0]} name="Denied" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Trust level pie */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Trust Distribution
            </CardTitle>
            <CardDescription>Device trust levels</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={trustData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                  {trustData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Device type distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Cpu className="h-4 w-4" />
              Device Types
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={stats.typeDistribution} layout="vertical">
                <XAxis type="number" tick={{ fontSize: 10 }} />
                <YAxis dataKey="type" type="category" tick={{ fontSize: 11 }} width={100} />
                <Tooltip />
                <Bar dataKey="count" fill="#6366f1" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Zone breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Devices per Zone
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={zoneData} cx="50%" cy="50%" outerRadius={80} dataKey="count" nameKey="zone" label={({ zone, count }) => `${zone}: ${count}`}>
                  {zoneData.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Zero-Trust Principles */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Zero-Trust Principles Applied</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { title: "Verify Explicitly", desc: "Every device is identified by MAC, IP, type, and zone before access is evaluated." },
              { title: "Least Privilege", desc: "Policies restrict each device type to only the services it needs — nothing more." },
              { title: "Assume Breach", desc: "Unknown and quarantined devices are denied by default. All access attempts are logged." },
            ].map((p) => (
              <div key={p.title} className="rounded-lg border p-4">
                <Badge className="mb-2 bg-emerald-500/10 text-emerald-600 border-emerald-500/20">{p.title}</Badge>
                <p className="text-xs text-muted-foreground">{p.desc}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
