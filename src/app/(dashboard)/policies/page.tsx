"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { AccessPolicy } from "@/lib/zt-data";
import { FileKey2, ShieldCheck, ShieldX, ArrowRight } from "lucide-react";

export default function PoliciesPage() {
  const [policies, setPolicies] = useState<AccessPolicy[]>([]);

  useEffect(() => {
    fetch("/api/policies").then(r => r.json()).then(setPolicies);
  }, []);

  const sorted = [...policies].sort((a, b) => a.priority - b.priority);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <FileKey2 className="h-6 w-6" /> Access Policies
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Zero-Trust policy framework defining permitted and restricted device communications
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="py-4">
          <CardContent className="flex flex-col items-center gap-1 px-4">
            <span className="text-2xl font-bold">{policies.length}</span>
            <span className="text-[11px] text-muted-foreground">Total Policies</span>
          </CardContent>
        </Card>
        <Card className="py-4">
          <CardContent className="flex flex-col items-center gap-1 px-4">
            <span className="text-2xl font-bold text-emerald-500">{policies.filter(p => p.action === "allow").length}</span>
            <span className="text-[11px] text-muted-foreground">Allow Rules</span>
          </CardContent>
        </Card>
        <Card className="py-4">
          <CardContent className="flex flex-col items-center gap-1 px-4">
            <span className="text-2xl font-bold text-red-500">{policies.filter(p => p.action === "deny").length}</span>
            <span className="text-[11px] text-muted-foreground">Deny Rules</span>
          </CardContent>
        </Card>
        <Card className="py-4">
          <CardContent className="flex flex-col items-center gap-1 px-4">
            <span className="text-2xl font-bold text-emerald-500">{policies.filter(p => p.enabled).length}</span>
            <span className="text-[11px] text-muted-foreground">Enabled</span>
          </CardContent>
        </Card>
      </div>

      {/* Policy Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Policy Rules (sorted by priority)</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[60px]">Priority</TableHead>
                <TableHead>Policy Name</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Source</TableHead>
                <TableHead className="w-[30px]"></TableHead>
                <TableHead>Destination</TableHead>
                <TableHead>Service</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sorted.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>
                    <Badge variant="outline" className="font-mono text-xs">{p.priority}</Badge>
                  </TableCell>
                  <TableCell className="font-medium text-sm">{p.name}</TableCell>
                  <TableCell className="text-xs text-muted-foreground max-w-[200px]">{p.description}</TableCell>
                  <TableCell>
                      <div className="flex flex-col gap-1">
                        <Badge variant="secondary" className="text-xs capitalize w-fit">{p.sourceZone === "*" ? "Any Zone" : p.sourceZone}</Badge>
                        <span className="text-[10px] text-muted-foreground capitalize">{p.sourceDeviceType === "*" ? "Any device" : p.sourceDeviceType}</span>
                        {p.sourceTrustLevel !== "*" && <span className="text-[10px] text-muted-foreground capitalize">Trust: {p.sourceTrustLevel}</span>}
                        {p.sourceStatus !== "*" && <span className="text-[10px] text-muted-foreground capitalize">Status: {p.sourceStatus}</span>}
                      </div>
                    </TableCell>
                  <TableCell>
                    <ArrowRight className="h-3 w-3 text-muted-foreground" />
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="text-xs capitalize">{p.destZone === "*" ? "Any Zone" : p.destZone}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="font-mono text-xs uppercase">{p.destService}</Badge>
                  </TableCell>
                  <TableCell>
                    {p.action === "allow" ? (
                      <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20 text-xs">
                        <ShieldCheck className="h-3 w-3 mr-1" /> Allow
                      </Badge>
                    ) : (
                      <Badge className="bg-red-500/10 text-red-600 border-red-500/20 text-xs">
                        <ShieldX className="h-3 w-3 mr-1" /> Deny
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge className={p.enabled ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 text-xs" : "bg-zinc-500/10 text-zinc-500 border-zinc-500/20 text-xs"}>
                      {p.enabled ? "Enabled" : "Disabled"}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Zero-Trust default */}
      <Card className="border-amber-500/30 bg-amber-500/5">
        <CardContent className="pt-5">
          <div className="flex items-start gap-3">
            <ShieldX className="h-5 w-5 text-amber-500 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-amber-600">Default Deny Policy (Implicit)</p>
              <p className="text-xs text-muted-foreground mt-1">
                If no explicit policy matches a request, access is denied by default. This is the core
                principle of Zero-Trust: never trust, always verify. All traffic that does not match
                an allow rule is automatically blocked.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
