"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { IoTDevice, Zone } from "@/lib/zt-data";
import { ShieldAlert, ShieldCheck, ShieldX, Play, ArrowRight, RotateCcw } from "lucide-react";

interface SimResult {
  action: "allow" | "deny";
  policy: { id: string; name: string; description: string };
  reason: string;
}

const ZONES: Zone[] = ["classroom", "laboratory", "admin", "surveillance", "common-area", "server-room"];
const SERVICES = ["mqtt", "http", "https", "rtsp", "ssh", "dns", "ntp"];

export default function SimulatePage() {
  const [devices, setDevices] = useState<IoTDevice[]>([]);
  const [deviceId, setDeviceId] = useState("");
  const [destIp, setDestIp] = useState("10.0.6.1");
  const [destService, setDestService] = useState("http");
  const [destZone, setDestZone] = useState<Zone>("server-room");
  const [result, setResult] = useState<SimResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<Array<SimResult & { device: string; destIp: string; service: string; zone: string }>>([]);

  useEffect(() => {
    fetch("/api/devices").then(r => r.json()).then((d: IoTDevice[]) => {
      setDevices(d);
      if (d.length > 0) setDeviceId(d[0].id);
    });
  }, []);

  const selectedDevice = devices.find(d => d.id === deviceId);

  async function runSimulation() {
    if (!deviceId) return;
    setLoading(true);
    setResult(null);
    const res = await fetch("/api/evaluate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ deviceId, destIp, destService, destZone }),
    });
    const data: SimResult = await res.json();
    setResult(data);
    setHistory(prev => [{
      ...data,
      device: selectedDevice?.name || deviceId,
      destIp,
      service: destService,
      zone: destZone,
    }, ...prev].slice(0, 20));
    setLoading(false);
  }

  function reset() {
    setResult(null);
    if (devices.length > 0) setDeviceId(devices[0].id);
    setDestIp("10.0.6.1");
    setDestService("http");
    setDestZone("server-room");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <ShieldAlert className="h-6 w-6" /> Access Simulation
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Test the Zero-Trust policy engine by simulating access requests from any device
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Request form */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Simulate Access Request</CardTitle>
            <CardDescription>Select a source device and destination to evaluate the policy engine decision</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="text-xs">Source Device</Label>
              <Select value={deviceId} onValueChange={setDeviceId}>
                <SelectTrigger><SelectValue placeholder="Select device" /></SelectTrigger>
                <SelectContent>
                  {devices.map(d => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.name} ({d.ip}) — {d.trustLevel}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {selectedDevice && (
                <div className="flex gap-2 mt-1">
                  <Badge variant="outline" className="text-[10px] capitalize">{selectedDevice.type}</Badge>
                  <Badge variant="secondary" className="text-[10px] capitalize">{selectedDevice.zone}</Badge>
                  <Badge className={`text-[10px] capitalize ${
                    selectedDevice.trustLevel === "trusted" ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" :
                    selectedDevice.trustLevel === "restricted" ? "bg-amber-500/10 text-amber-600 border-amber-500/20" :
                    "bg-red-500/10 text-red-600 border-red-500/20"
                  }`}>{selectedDevice.trustLevel}</Badge>
                  <Badge className={`text-[10px] capitalize ${
                    selectedDevice.status === "online" ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" :
                    selectedDevice.status === "quarantined" ? "bg-red-500/10 text-red-600 border-red-500/20" :
                    "bg-zinc-500/10 text-zinc-500 border-zinc-500/20"
                  }`}>{selectedDevice.status}</Badge>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label className="text-xs">Destination IP</Label>
              <Input value={destIp} onChange={e => setDestIp(e.target.value)} placeholder="e.g. 10.0.6.1" />
            </div>

            <div className="space-y-2">
              <Label className="text-xs">Destination Service / Protocol</Label>
              <Select value={destService} onValueChange={setDestService}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {SERVICES.map(s => <SelectItem key={s} value={s}>{s.toUpperCase()}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-xs">Destination Zone</Label>
              <Select value={destZone} onValueChange={(v) => setDestZone(v as Zone)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {ZONES.map(z => <SelectItem key={z} value={z} className="capitalize">{z.replace("-", " ")}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2 pt-2">
              <Button onClick={runSimulation} disabled={!deviceId || loading} className="flex-1 bg-emerald-600 hover:bg-emerald-700">
                <Play className="h-4 w-4 mr-2" />
                {loading ? "Evaluating..." : "Evaluate Access"}
              </Button>
              <Button variant="outline" onClick={reset}>
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Result */}
        <div className="space-y-4">
          {result ? (
            <Card className={result.action === "allow"
              ? "border-emerald-500/40 bg-emerald-500/5"
              : "border-red-500/40 bg-red-500/5"
            }>
              <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2">
                  {result.action === "allow"
                    ? <ShieldCheck className="h-5 w-5 text-emerald-500" />
                    : <ShieldX className="h-5 w-5 text-red-500" />
                  }
                  Access {result.action === "allow" ? "ALLOWED" : "DENIED"}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3 text-sm">
                  <Badge variant="secondary" className="capitalize">{selectedDevice?.name}</Badge>
                  <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  <Badge variant="outline" className="font-mono">{destIp}</Badge>
                  <Badge variant="outline" className="uppercase font-mono">{destService}</Badge>
                </div>

                <div className="border rounded-lg p-4 bg-background/50 space-y-2">
                  <p className="text-xs text-muted-foreground">Matching Policy</p>
                  <p className="text-sm font-semibold">{result.policy.name}</p>
                  <p className="text-xs text-muted-foreground">{result.policy.description}</p>
                  <Badge variant="outline" className="text-[10px] font-mono">{result.policy.id}</Badge>
                </div>

                <div className="border rounded-lg p-4 bg-background/50">
                  <p className="text-xs text-muted-foreground">Reason</p>
                  <p className="text-sm mt-1">{result.reason}</p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                <ShieldAlert className="h-10 w-10 mb-3 opacity-30" />
                <p className="text-sm font-medium">No simulation result yet</p>
                <p className="text-xs mt-1">Configure a request and click Evaluate Access</p>
              </CardContent>
            </Card>
          )}

          {/* Quick test scenarios */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Quick Test Scenarios</CardTitle>
              <CardDescription>Pre-built test cases to demonstrate policy enforcement</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {[
                  { label: "Camera → RTSP to Server Room", deviceId: "dev-001", destIp: "10.0.6.1", service: "rtsp", zone: "server-room" as Zone, expect: "allow" },
                  { label: "Quarantined Device → Any", deviceId: "dev-009", destIp: "10.0.6.1", service: "http", zone: "server-room" as Zone, expect: "deny" },
                  { label: "Sensor → SSH (blocked)", deviceId: "dev-002", destIp: "10.0.6.2", service: "ssh", zone: "server-room" as Zone, expect: "deny" },
                  { label: "Sensor → MQTT to Server", deviceId: "dev-002", destIp: "10.0.6.1", service: "mqtt", zone: "server-room" as Zone, expect: "allow" },
                  { label: "Display → HTTP content", deviceId: "dev-003", destIp: "10.0.3.1", service: "http", zone: "classroom" as Zone, expect: "allow" },
                  { label: "Untrusted → Admin Zone", deviceId: "dev-007", destIp: "10.0.4.1", service: "http", zone: "admin" as Zone, expect: "deny" },
                ].map((scenario, i) => (
                  <button
                    key={i}
                    className="w-full text-left border rounded-lg p-3 hover:bg-muted/50 transition-colors flex items-center justify-between"
                    onClick={() => {
                      setDeviceId(scenario.deviceId);
                      setDestIp(scenario.destIp);
                      setDestService(scenario.service);
                      setDestZone(scenario.zone);
                      setResult(null);
                    }}
                  >
                    <span className="text-sm">{scenario.label}</span>
                    <Badge className={scenario.expect === "allow"
                      ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 text-xs"
                      : "bg-red-500/10 text-red-600 border-red-500/20 text-xs"
                    }>
                      Expected: {scenario.expect}
                    </Badge>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* History */}
      {history.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Simulation History</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {history.map((h, i) => (
                <div key={i} className="flex items-center gap-3 border rounded-lg px-3 py-2">
                  {h.action === "allow"
                    ? <ShieldCheck className="h-4 w-4 text-emerald-500 shrink-0" />
                    : <ShieldX className="h-4 w-4 text-red-500 shrink-0" />
                  }
                  <span className="text-sm truncate">{h.device}</span>
                  <ArrowRight className="h-3 w-3 text-muted-foreground shrink-0" />
                  <span className="font-mono text-xs">{h.destIp}</span>
                  <Badge variant="outline" className="text-[10px] uppercase shrink-0">{h.service}</Badge>
                  <Badge variant="secondary" className="text-[10px] capitalize shrink-0">{h.zone.replace("-", " ")}</Badge>
                  <span className="flex-1" />
                  <Badge className={`text-[10px] shrink-0 ${
                    h.action === "allow"
                      ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                      : "bg-red-500/10 text-red-600 border-red-500/20"
                  }`}>
                    {h.action.toUpperCase()}
                  </Badge>
                  <span className="text-[10px] text-muted-foreground truncate max-w-[200px]">{h.policy.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
