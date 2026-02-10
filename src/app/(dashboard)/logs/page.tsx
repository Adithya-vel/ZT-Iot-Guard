"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { AccessLog } from "@/lib/zt-data";
import { ScrollText, Search, ShieldCheck, ShieldX } from "lucide-react";

export default function LogsPage() {
  const [logs, setLogs] = useState<AccessLog[]>([]);
  const [search, setSearch] = useState("");
  const [filterAction, setFilterAction] = useState("all");
  const [filterService, setFilterService] = useState("all");

  useEffect(() => {
    fetch("/api/logs").then(r => r.json()).then(setLogs);
  }, []);

  const services = [...new Set(logs.map(l => l.destService))].sort();

  const filtered = logs.filter((l) => {
    const matchSearch =
      l.deviceName.toLowerCase().includes(search.toLowerCase()) ||
      l.sourceIp.includes(search) ||
      l.destIp.includes(search) ||
      l.policyName.toLowerCase().includes(search.toLowerCase());
    const matchAction = filterAction === "all" || l.action === filterAction;
    const matchService = filterService === "all" || l.destService === filterService;
    return matchSearch && matchAction && matchService;
  });

  const allowedCount = logs.filter(l => l.action === "allow").length;
  const deniedCount = logs.filter(l => l.action === "deny").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <ScrollText className="h-6 w-6" /> Access Logs
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Complete audit trail of all network access decisions made by the Zero-Trust policy engine
        </p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="py-4">
          <CardContent className="flex flex-col items-center gap-1 px-4">
            <span className="text-2xl font-bold">{logs.length}</span>
            <span className="text-[11px] text-muted-foreground">Total Events</span>
          </CardContent>
        </Card>
        <Card className="py-4">
          <CardContent className="flex flex-col items-center gap-1 px-4">
            <span className="text-2xl font-bold text-emerald-500">{allowedCount}</span>
            <span className="text-[11px] text-muted-foreground">Allowed</span>
          </CardContent>
        </Card>
        <Card className="py-4">
          <CardContent className="flex flex-col items-center gap-1 px-4">
            <span className="text-2xl font-bold text-red-500">{deniedCount}</span>
            <span className="text-[11px] text-muted-foreground">Denied</span>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-4">
          <div className="flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by device, IP, or policy..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={filterAction} onValueChange={setFilterAction}>
              <SelectTrigger className="w-[140px]"><SelectValue placeholder="Action" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Actions</SelectItem>
                <SelectItem value="allow">Allowed</SelectItem>
                <SelectItem value="deny">Denied</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterService} onValueChange={setFilterService}>
              <SelectTrigger className="w-[140px]"><SelectValue placeholder="Service" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Services</SelectItem>
                {services.map(s => <SelectItem key={s} value={s}>{s.toUpperCase()}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Log Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">{filtered.length} Log Entr{filtered.length !== 1 ? "ies" : "y"}</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Timestamp</TableHead>
                <TableHead>Device</TableHead>
                <TableHead>Source IP</TableHead>
                <TableHead>Dest IP</TableHead>
                <TableHead>Service</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Policy</TableHead>
                <TableHead>Reason</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((l) => (
                <TableRow key={l.id}>
                  <TableCell className="text-xs font-mono whitespace-nowrap">
                    {new Date(l.timestamp).toLocaleString("en-US", {
                      month: "short", day: "2-digit",
                      hour: "2-digit", minute: "2-digit", second: "2-digit",
                      hour12: false,
                    })}
                  </TableCell>
                  <TableCell className="text-sm">{l.deviceName}</TableCell>
                  <TableCell className="font-mono text-xs">{l.sourceIp}</TableCell>
                  <TableCell className="font-mono text-xs">{l.destIp}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="font-mono text-xs uppercase">{l.destService}</Badge>
                  </TableCell>
                  <TableCell>
                    {l.action === "allow" ? (
                      <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20 text-xs">
                        <ShieldCheck className="h-3 w-3 mr-1" /> Allow
                      </Badge>
                    ) : (
                      <Badge className="bg-red-500/10 text-red-600 border-red-500/20 text-xs">
                        <ShieldX className="h-3 w-3 mr-1" /> Deny
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-xs">{l.policyName}</TableCell>
                  <TableCell className="text-xs text-muted-foreground max-w-[250px] truncate">{l.reason}</TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                    No log entries match your filters.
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
