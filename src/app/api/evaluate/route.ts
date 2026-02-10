import { NextRequest, NextResponse } from "next/server";
import { evaluateAccess, type Zone } from "@/lib/zt-data";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { deviceId, destIp, destService, destZone } = body as {
    deviceId: string;
    destIp: string;
    destService: string;
    destZone: Zone;
  };

  if (!deviceId || !destIp || !destService || !destZone) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const result = evaluateAccess({ deviceId, destIp, destService, destZone });
  return NextResponse.json(result);
}
