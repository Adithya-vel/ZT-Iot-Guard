"use client";

import { useEffect, useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { IoTDevice, AccessLog } from "@/lib/zt-data";
import { Network, Wifi, WifiOff, ShieldAlert, Shield, ArrowRight } from "lucide-react";

const ZONE_COLORS: Record<string, string> = {
  surveillance: "#ef4444",
  laboratory: "#6366f1",
  classroom: "#10b981",
  admin: "#f59e0b",
  "common-area": "#8b5cf6",
  "server-room": "#ec4899",
};

const ZONE_POSITIONS: Record<string, { x: number; y: number }> = {
  surveillance: { x: 120, y: 80 },
  laboratory: { x: 380, y: 80 },
  classroom: { x: 640, y: 80 },
  admin: { x: 120, y: 320 },
  "common-area": { x: 380, y: 320 },
  "server-room": { x: 640, y: 320 },
};

const STATUS_ICON_COLOR: Record<string, string> = {
  online: "#10b981",
  offline: "#71717a",
  quarantined: "#ef4444",
};

export default function NetworkMapPage() {
  const [devices, setDevices] = useState<IoTDevice[]>([]);
  const [logs, setLogs] = useState<AccessLog[]>([]);
  const [selectedZone, setSelectedZone] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/devices").then(r => r.json()).then(setDevices);
    fetch("/api/logs").then(r => r.json()).then(setLogs);
  }, []);

  const zones = useMemo(() => {
    const map: Record<string, IoTDevice[]> = {};
    devices.forEach(d => {
      if (!map[d.zone]) map[d.zone] = [];
      map[d.zone].push(d);
    });
    return map;
  }, [devices]);

  // Traffic between zones (aggregated from logs)
  const zoneTraffic = useMemo(() => {
    const traffic: { from: string; to: string; allowed: number; denied: number }[] = [];
    const map = new Map<string, { allowed: number; denied: number }>();

    logs.forEach(l => {
      const srcDevice = devices.find(d => d.id === l.deviceId);
      if (!srcDevice) return;
      // Infer dest zone from dest IP range
      const destZone = inferZone(l.destIp);
      const key = `${srcDevice.zone}→${destZone}`;
      if (!map.has(key)) map.set(key, { allowed: 0, denied: 0 });
      const entry = map.get(key)!;
      if (l.action === "allow") entry.allowed++;
      else entry.denied++;
    });

    map.forEach((v, k) => {
      const [from, to] = k.split("→");
      traffic.push({ from, to, ...v });
    });

    return traffic;
  }, [logs, devices]);

  const selectedDevices = selectedZone ? (zones[selectedZone] || []) : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Network className="h-6 w-6" /> Network Map
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Visual topology of campus IoT zones and inter-zone communication flows
        </p>
      </div>

      {/* SVG Network Map */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Campus Network Topology</CardTitle>
          <CardDescription>Click a zone to view its devices. Lines show traffic flows between zones.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <svg viewBox="0 0 800 500" className="w-full max-w-[800px] mx-auto" style={{ minHeight: 400 }}>
              {/* Traffic lines */}
              {zoneTraffic.map((t, i) => {
                const from = ZONE_POSITIONS[t.from];
                const to = ZONE_POSITIONS[t.to];
                if (!from || !to || t.from === t.to) return null;
                const total = t.allowed + t.denied;
                const opacity = Math.min(0.2 + (total / 20) * 0.6, 0.8);
                const color = t.denied > t.allowed ? "#ef4444" : "#10b981";
                return (
                  <line
                    key={i}
                    x1={from.x + 60}
                    y1={from.y + 50}
                    x2={to.x + 60}
                    y2={to.y + 50}
                    stroke={color}
                    strokeWidth={Math.max(1, Math.min(total / 5, 4))}
                    strokeOpacity={opacity}
                    strokeDasharray={t.denied > t.allowed ? "6 3" : undefined}
                  />
                );
              })}

              {/* Zone nodes */}
              {Object.entries(ZONE_POSITIONS).map(([zone, pos]) => {
                const color = ZONE_COLORS[zone] || "#6b7280";
                const devicesInZone = zones[zone] || [];
                const isSelected = selectedZone === zone;
                return (
                  <g
                    key={zone}
                    onClick={() => setSelectedZone(isSelected ? null : zone)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={pos.x}
                      y={pos.y}
                      width={120}
                      height={100}
                      rx={8}
                      fill={isSelected ? color : `${color}22`}
                      stroke={color}
                      strokeWidth={isSelected ? 2.5 : 1.5}
                    />
                    <text
                      x={pos.x + 60}
                      y={pos.y + 35}
                      textAnchor="middle"
                      className="text-xs font-semibold"
                      fill={isSelected ? "#fff" : color}
                    >
                      {zone.replace("-", " ").replace(/\b\w/g, c => c.toUpperCase())}
                    </text>
                    <text
                      x={pos.x + 60}
                      y={pos.y + 55}
                      textAnchor="middle"
                      className="text-[10px]"
                      fill={isSelected ? "#ffffffcc" : "#888"}
                    >
                      {devicesInZone.length} device{devicesInZone.length !== 1 ? "s" : ""}
                    </text>
                    {/* Status dots */}
                    <g>
                      {devicesInZone.slice(0, 5).map((d, j) => (
                        <circle
                          key={d.id}
                          cx={pos.x + 30 + j * 15}
                          cy={pos.y + 75}
                          r={4}
                          fill={STATUS_ICON_COLOR[d.status]}
                        />
                      ))}
                      {devicesInZone.length > 5 && (
                        <text
                          x={pos.x + 105}
                          y={pos.y + 79}
                          className="text-[8px]"
                          fill="#888"
                        >
                          +{devicesInZone.length - 5}
                        </text>
                      )}
                    </g>
                  </g>
                );
              })}

              {/* Central policy engine */}
              <g>
                <circle cx={400} cy={230} r={28} fill="#10b981" fillOpacity={0.15} stroke="#10b981" strokeWidth={1.5} />
                <text x={400} y={226} textAnchor="middle" className="text-[9px] font-bold" fill="#10b981">ZT Policy</text>
                <text x={400} y={240} textAnchor="middle" className="text-[8px]" fill="#10b981">Engine</text>
              </g>

              {/* Legend */}
              <g>
                <circle cx={30} cy={460} r={5} fill="#10b981" />
                <text x={42} y={464} className="text-[10px]" fill="#888">Online</text>
                <circle cx={100} cy={460} r={5} fill="#71717a" />
                <text x={112} y={464} className="text-[10px]" fill="#888">Offline</text>
                <circle cx={170} cy={460} r={5} fill="#ef4444" />
                <text x={182} y={464} className="text-[10px]" fill="#888">Quarantined</text>
                <line x1={270} y1={460} x2={300} y2={460} stroke="#10b981" strokeWidth={2} />
                <text x={308} y={464} className="text-[10px]" fill="#888">Allowed traffic</text>
                <line x1={420} y1={460} x2={450} y2={460} stroke="#ef4444" strokeWidth={2} strokeDasharray="6 3" />
                <text x={458} y={464} className="text-[10px]" fill="#888">Denied traffic</text>
              </g>
            </svg>
          </div>
        </CardContent>
      </Card>

      {/* Selected zone detail */}
      {selectedZone && selectedDevices.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Zone: <span className="capitalize">{selectedZone.replace("-", " ")}</span>
              <Badge variant="outline" className="ml-2">{selectedDevices.length} devices</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {selectedDevices.map(d => (
                <div key={d.id} className="border rounded-lg p-3 flex items-start gap-3">
                  <div className="mt-1">
                    {d.status === "online" ? <Wifi className="h-4 w-4 text-emerald-500" /> :
                     d.status === "quarantined" ? <ShieldAlert className="h-4 w-4 text-red-500" /> :
                     <WifiOff className="h-4 w-4 text-zinc-400" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{d.name}</p>
                    <p className="text-[11px] text-muted-foreground font-mono">{d.ip}</p>
                    <div className="flex gap-1.5 mt-1.5">
                      <Badge variant="outline" className="text-[10px] capitalize">{d.type}</Badge>
                      <Badge className={`text-[10px] capitalize ${
                        d.trustLevel === "trusted" ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" :
                        d.trustLevel === "restricted" ? "bg-amber-500/10 text-amber-600 border-amber-500/20" :
                        "bg-red-500/10 text-red-600 border-red-500/20"
                      }`}>{d.trustLevel}</Badge>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Zone traffic summary */}
      {zoneTraffic.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Inter-Zone Traffic Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {zoneTraffic
                .filter(t => t.from !== t.to)
                .sort((a, b) => (b.allowed + b.denied) - (a.allowed + a.denied))
                .slice(0, 9)
                .map((t, i) => (
                <div key={i} className="border rounded-lg p-3">
                  <div className="flex items-center gap-2 text-sm">
                    <Badge variant="secondary" className="capitalize text-xs">{t.from.replace("-", " ")}</Badge>
                    <ArrowRight className="h-3 w-3 text-muted-foreground" />
                    <Badge variant="secondary" className="capitalize text-xs">{t.to.replace("-", " ")}</Badge>
                  </div>
                  <div className="flex gap-4 mt-2">
                    <span className="text-xs text-emerald-600">{t.allowed} allowed</span>
                    <span className="text-xs text-red-500">{t.denied} denied</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function inferZone(ip: string): string {
  if (ip.startsWith("10.0.1.")) return "surveillance";
  if (ip.startsWith("10.0.2.")) return "laboratory";
  if (ip.startsWith("10.0.3.")) return "classroom";
  if (ip.startsWith("10.0.4.")) return "admin";
  if (ip.startsWith("10.0.5.")) return "common-area";
  if (ip.startsWith("10.0.6.")) return "server-room";
  return "common-area";
}
