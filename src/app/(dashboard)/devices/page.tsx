"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { IoTDevice } from "@/lib/zt-data";
import { Cpu, Search, Wifi, WifiOff, ShieldAlert } from "lucide-react";

const statusConfig: Record<string, { label: string; class: string; icon: typeof Wifi }> = {
  online: { label: "Online", class: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20", icon: Wifi },
  offline: { label: "Offline", class: "bg-zinc-500/10 text-zinc-500 border-zinc-500/20", icon: WifiOff },
  quarantined: { label: "Quarantined", class: "bg-red-500/10 text-red-600 border-red-500/20", icon: ShieldAlert },
};

const trustConfig: Record<string, { class: string }> = {
  trusted: { class: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" },
  restricted: { class: "bg-amber-500/10 text-amber-600 border-amber-500/20" },
  untrusted: { class: "bg-red-500/10 text-red-600 border-red-500/20" },
};

export default function DevicesPage() {
  const [devices, setDevices] = useState<IoTDevice[]>([]);
  const [search, setSearch] = useState("");
  const [filterZone, setFilterZone] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterTrust, setFilterTrust] = useState("all");

  useEffect(() => {
    fetch("/api/devices").then(r => r.json()).then(setDevices);
  }, []);

  const filtered = devices.filter((d) => {
    const matchSearch = d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.ip.includes(search) || d.mac.toLowerCase().includes(search.toLowerCase());
    const matchZone = filterZone === "all" || d.zone === filterZone;
    const matchStatus = filterStatus === "all" || d.status === filterStatus;
    const matchTrust = filterTrust === "all" || d.trustLevel === filterTrust;
    return matchSearch && matchZone && matchStatus && matchTrust;
  });

  const zones = [...new Set(devices.map(d => d.zone))];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2"><Cpu className="h-6 w-6" /> IoT Devices</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Registered campus IoT devices with trust classification and network attributes
        </p>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-4">
          <div className="flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, IP, or MAC..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={filterZone} onValueChange={setFilterZone}>
              <SelectTrigger className="w-[160px]"><SelectValue placeholder="Zone" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Zones</SelectItem>
                {zones.map(z => <SelectItem key={z} value={z}>{z}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-[160px]"><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="online">Online</SelectItem>
                <SelectItem value="offline">Offline</SelectItem>
                <SelectItem value="quarantined">Quarantined</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterTrust} onValueChange={setFilterTrust}>
              <SelectTrigger className="w-[160px]"><SelectValue placeholder="Trust" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Trust</SelectItem>
                <SelectItem value="trusted">Trusted</SelectItem>
                <SelectItem value="restricted">Restricted</SelectItem>
                <SelectItem value="untrusted">Untrusted</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Device Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">{filtered.length} Device{filtered.length !== 1 && "s"}</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Device</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>IP / MAC</TableHead>
                <TableHead>Zone</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Trust</TableHead>
                <TableHead>Firmware</TableHead>
                <TableHead>Last Seen</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((d) => {
                const st = statusConfig[d.status];
                const tr = trustConfig[d.trustLevel];
                return (
                  <TableRow key={d.id}>
                    <TableCell>
                      <div className="font-medium text-sm">{d.name}</div>
                      <div className="text-[11px] text-muted-foreground">{d.manufacturer}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="capitalize text-xs">{d.type}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm font-mono">{d.ip}</div>
                      <div className="text-[11px] text-muted-foreground font-mono">{d.mac}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="capitalize text-xs">{d.zone}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={`${st.class} text-xs`}>
                        <st.icon className="h-3 w-3 mr-1" />
                        {st.label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={`${tr.class} text-xs capitalize`}>{d.trustLevel}</Badge>
                    </TableCell>
                    <TableCell className="text-xs font-mono">{d.firmware}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {new Date(d.lastSeen).toLocaleTimeString()}
                    </TableCell>
                  </TableRow>
                );
              })}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                    No devices match your filters.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
