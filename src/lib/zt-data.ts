// Zero-Trust IoT Access Control - Data Store & Types

// ─── Types ───────────────────────────────────────────────────────────

export type DeviceType = "camera" | "sensor" | "actuator" | "gateway" | "display" | "thermostat" | "access-point";
export type DeviceStatus = "online" | "offline" | "quarantined";
export type TrustLevel = "trusted" | "untrusted" | "restricted";
export type Zone = "classroom" | "laboratory" | "admin" | "surveillance" | "common-area" | "server-room";
export type LogAction = "allow" | "deny";

export interface IoTDevice {
  id: string;
  name: string;
  type: DeviceType;
  mac: string;
  ip: string;
  zone: Zone;
  status: DeviceStatus;
  trustLevel: TrustLevel;
  lastSeen: string; // ISO
  firmware: string;
  manufacturer: string;
}

export interface AccessPolicy {
  id: string;
  name: string;
  description: string;
  sourceZone: Zone | "*";
  destZone: Zone | "*";
  sourceDeviceType: DeviceType | "*";
  sourceTrustLevel: TrustLevel | "*";
  sourceStatus: DeviceStatus | "*";
  destService: string; // e.g. "mqtt", "http", "ssh", "all"
  action: LogAction;
  enabled: boolean;
  priority: number;
}

export interface AccessLog {
  id: string;
  timestamp: string;
  deviceId: string;
  deviceName: string;
  sourceIp: string;
  destIp: string;
  destService: string;
  action: LogAction;
  policyId: string;
  policyName: string;
  reason: string;
}

// ─── Seed data ───────────────────────────────────────────────────────

const now = Date.now();
const ms = (min: number) => new Date(now - min * 60_000).toISOString();

export const devices: IoTDevice[] = [
  { id: "dev-001", name: "Hallway Camera A1", type: "camera", mac: "AA:BB:CC:11:22:01", ip: "10.0.1.10", zone: "surveillance", status: "online", trustLevel: "trusted", lastSeen: ms(1), firmware: "v3.2.1", manufacturer: "HikVision" },
  { id: "dev-002", name: "Lab Temp Sensor", type: "sensor", mac: "AA:BB:CC:11:22:02", ip: "10.0.2.20", zone: "laboratory", status: "online", trustLevel: "trusted", lastSeen: ms(2), firmware: "v1.4.0", manufacturer: "Xiaomi" },
  { id: "dev-003", name: "Classroom Projector", type: "display", mac: "AA:BB:CC:11:22:03", ip: "10.0.3.30", zone: "classroom", status: "online", trustLevel: "trusted", lastSeen: ms(5), firmware: "v2.1.0", manufacturer: "Epson" },
  { id: "dev-004", name: "Smart Thermostat B2", type: "thermostat", mac: "AA:BB:CC:11:22:04", ip: "10.0.4.40", zone: "admin", status: "online", trustLevel: "restricted", lastSeen: ms(3), firmware: "v1.0.3", manufacturer: "Nest" },
  { id: "dev-005", name: "Door Lock Lab-3", type: "actuator", mac: "AA:BB:CC:11:22:05", ip: "10.0.2.50", zone: "laboratory", status: "online", trustLevel: "trusted", lastSeen: ms(1), firmware: "v2.5.0", manufacturer: "August" },
  { id: "dev-006", name: "WiFi AP Commons", type: "access-point", mac: "AA:BB:CC:11:22:06", ip: "10.0.5.60", zone: "common-area", status: "online", trustLevel: "trusted", lastSeen: ms(0), firmware: "v4.0.1", manufacturer: "Ubiquiti" },
  { id: "dev-007", name: "Parking Camera B3", type: "camera", mac: "AA:BB:CC:11:22:07", ip: "10.0.1.70", zone: "surveillance", status: "offline", trustLevel: "untrusted", lastSeen: ms(120), firmware: "v2.0.0", manufacturer: "Dahua" },
  { id: "dev-008", name: "Server Room Sensor", type: "sensor", mac: "AA:BB:CC:11:22:08", ip: "10.0.6.80", zone: "server-room", status: "online", trustLevel: "trusted", lastSeen: ms(1), firmware: "v3.1.2", manufacturer: "Sensirion" },
  { id: "dev-009", name: "Unknown Device X", type: "gateway", mac: "AA:BB:CC:11:22:09", ip: "10.0.5.99", zone: "common-area", status: "quarantined", trustLevel: "untrusted", lastSeen: ms(15), firmware: "unknown", manufacturer: "Unknown" },
  { id: "dev-010", name: "Classroom Mic Array", type: "sensor", mac: "AA:BB:CC:11:22:10", ip: "10.0.3.31", zone: "classroom", status: "online", trustLevel: "trusted", lastSeen: ms(4), firmware: "v1.2.0", manufacturer: "Shure" },
  { id: "dev-011", name: "Lab Exhaust Ctrl", type: "actuator", mac: "AA:BB:CC:11:22:11", ip: "10.0.2.51", zone: "laboratory", status: "online", trustLevel: "restricted", lastSeen: ms(8), firmware: "v1.1.0", manufacturer: "Honeywell" },
  { id: "dev-012", name: "Entry Camera C1", type: "camera", mac: "AA:BB:CC:11:22:12", ip: "10.0.1.12", zone: "surveillance", status: "online", trustLevel: "trusted", lastSeen: ms(0), firmware: "v3.2.1", manufacturer: "HikVision" },
];

export const policies: AccessPolicy[] = [
  { id: "pol-001", name: "Camera → Surveillance Server", description: "Allow cameras to send footage to surveillance VLAN", sourceZone: "surveillance", destZone: "server-room", sourceDeviceType: "camera", sourceTrustLevel: "*", sourceStatus: "*", destService: "rtsp", action: "allow", enabled: true, priority: 1 },
  { id: "pol-002", name: "Sensors → MQTT Broker", description: "Allow sensors to publish to MQTT broker", sourceZone: "*", destZone: "server-room", sourceDeviceType: "sensor", sourceTrustLevel: "*", sourceStatus: "*", destService: "mqtt", action: "allow", enabled: true, priority: 2 },
  { id: "pol-003", name: "Block Untrusted → Admin", description: "Deny any untrusted device from accessing admin zone", sourceZone: "*", destZone: "admin", sourceDeviceType: "*", sourceTrustLevel: "untrusted", sourceStatus: "*", destService: "all", action: "deny", enabled: true, priority: 0 },
  { id: "pol-004", name: "Classroom Display → HTTP", description: "Allow classroom displays to fetch content via HTTP", sourceZone: "classroom", destZone: "*", sourceDeviceType: "display", sourceTrustLevel: "*", sourceStatus: "*", destService: "http", action: "allow", enabled: true, priority: 3 },
  { id: "pol-005", name: "Deny SSH from IoT", description: "Deny SSH access from all IoT devices", sourceZone: "*", destZone: "*", sourceDeviceType: "*", sourceTrustLevel: "*", sourceStatus: "*", destService: "ssh", action: "deny", enabled: true, priority: 1 },
  { id: "pol-006", name: "Gateway Internet", description: "Allow gateways to access internet for firmware updates", sourceZone: "*", destZone: "*", sourceDeviceType: "gateway", sourceTrustLevel: "*", sourceStatus: "*", destService: "https", action: "allow", enabled: true, priority: 4 },
  { id: "pol-007", name: "Actuators → Local Only", description: "Allow actuators to communicate within own zone only", sourceZone: "laboratory", destZone: "laboratory", sourceDeviceType: "actuator", sourceTrustLevel: "*", sourceStatus: "*", destService: "all", action: "allow", enabled: true, priority: 2 },
  { id: "pol-008", name: "Quarantined → Block All", description: "Block all traffic from quarantined devices", sourceZone: "*", destZone: "*", sourceDeviceType: "*", sourceTrustLevel: "*", sourceStatus: "quarantined", destService: "all", action: "deny", enabled: true, priority: 0 },
];

// Generate realistic access logs
function generateLogs(): AccessLog[] {
  const logs: AccessLog[] = [];
  const services = ["mqtt", "http", "https", "rtsp", "ssh", "dns", "ntp"];
  const destIps = ["10.0.6.1", "10.0.6.2", "10.0.6.5", "10.0.4.1", "10.0.3.1", "8.8.8.8"];

  for (let i = 0; i < 80; i++) {
    const device = devices[Math.floor(Math.random() * devices.length)];
    const service = services[Math.floor(Math.random() * services.length)];
    const destIp = destIps[Math.floor(Math.random() * destIps.length)];
    const denied = device.trustLevel === "untrusted" || device.status === "quarantined" || service === "ssh";
    const action: LogAction = denied ? "deny" : Math.random() > 0.15 ? "allow" : "deny";
    const policy = denied
      ? (service === "ssh" ? policies[4] : policies[2])
      : policies[Math.floor(Math.random() * policies.length)];

    logs.push({
      id: `log-${String(i + 1).padStart(3, "0")}`,
      timestamp: new Date(now - Math.random() * 24 * 60 * 60_000).toISOString(),
      deviceId: device.id,
      deviceName: device.name,
      sourceIp: device.ip,
      destIp,
      destService: service,
      action,
      policyId: policy.id,
      policyName: policy.name,
      reason: action === "deny"
        ? `Policy "${policy.name}" blocked ${service} from ${device.trustLevel} device`
        : `Policy "${policy.name}" permitted ${service} traffic`,
    });
  }

  return logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

export const accessLogs: AccessLog[] = generateLogs();

// ─── Policy engine: evaluate an access request ──────────────────────

export interface AccessRequest {
  deviceId: string;
  destIp: string;
  destService: string;
  destZone: Zone;
}

export function evaluateAccess(req: AccessRequest): { action: LogAction; policy: AccessPolicy; reason: string } {
  const device = devices.find(d => d.id === req.deviceId);
  if (!device) return { action: "deny", policy: policies[2], reason: "Unknown device" };

  // Sort by priority ascending (lower = higher priority)
  const sorted = [...policies].filter(p => p.enabled).sort((a, b) => a.priority - b.priority);

  for (const p of sorted) {
    const matchSource = p.sourceZone === "*" || p.sourceZone === device.zone;
    const matchDest = p.destZone === "*" || p.destZone === req.destZone;
    const matchType = p.sourceDeviceType === "*" || p.sourceDeviceType === device.type;
    const matchTrust = p.sourceTrustLevel === "*" || p.sourceTrustLevel === device.trustLevel;
    const matchStatus = p.sourceStatus === "*" || p.sourceStatus === device.status;
    const matchService = p.destService === "all" || p.destService === req.destService;

    if (matchSource && matchDest && matchType && matchTrust && matchStatus && matchService) {
      return {
        action: p.action,
        policy: p,
        reason: p.action === "deny"
          ? `Policy "${p.name}" blocked ${req.destService} from ${device.trustLevel} device`
          : `Policy "${p.name}" permitted ${req.destService} traffic`,
      };
    }
  }

  // Default deny (Zero-Trust)
  return { action: "deny", policy: { id: "default", name: "Default Deny", description: "Zero-Trust default", sourceZone: "*", destZone: "*", sourceDeviceType: "*", sourceTrustLevel: "*", sourceStatus: "*", destService: "all", action: "deny", enabled: true, priority: 999 }, reason: "No matching policy — default deny (Zero-Trust)" };
}

// ─── Stats helpers ───────────────────────────────────────────────────

export function getStats() {
  const totalDevices = devices.length;
  const online = devices.filter(d => d.status === "online").length;
  const quarantined = devices.filter(d => d.status === "quarantined").length;
  const trusted = devices.filter(d => d.trustLevel === "trusted").length;
  const restricted = devices.filter(d => d.trustLevel === "restricted").length;
  const untrusted = devices.filter(d => d.trustLevel === "untrusted").length;

  const totalLogs = accessLogs.length;
  const allowed = accessLogs.filter(l => l.action === "allow").length;
  const denied = accessLogs.filter(l => l.action === "deny").length;

  const activePolicies = policies.filter(p => p.enabled).length;

  // Per-zone device counts
  const zones: Record<string, number> = {};
  devices.forEach(d => { zones[d.zone] = (zones[d.zone] || 0) + 1; });

  // Per-hour log distribution (last 24h)
  const hourly: { hour: string; allowed: number; denied: number }[] = [];
  for (let h = 23; h >= 0; h--) {
    const start = now - (h + 1) * 3600_000;
    const end = now - h * 3600_000;
    const inRange = accessLogs.filter(l => {
      const t = new Date(l.timestamp).getTime();
      return t >= start && t < end;
    });
    const hourLabel = new Date(end).toLocaleTimeString("en-US", { hour: "2-digit", hour12: false });
    hourly.push({
      hour: hourLabel,
      allowed: inRange.filter(l => l.action === "allow").length,
      denied: inRange.filter(l => l.action === "deny").length,
    });
  }

  // Device type distribution
  const typeDistribution: { type: string; count: number }[] = [];
  const typeCounts: Record<string, number> = {};
  devices.forEach(d => { typeCounts[d.type] = (typeCounts[d.type] || 0) + 1; });
  Object.entries(typeCounts).forEach(([type, count]) => typeDistribution.push({ type, count }));

  return {
    totalDevices, online, quarantined, trusted, restricted, untrusted,
    totalLogs, allowed, denied, activePolicies,
    zones, hourly, typeDistribution,
  };
}
