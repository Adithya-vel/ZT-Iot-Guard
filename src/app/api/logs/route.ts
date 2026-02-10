import { NextResponse } from "next/server";
import { accessLogs } from "@/lib/zt-data";

export async function GET() {
  return NextResponse.json(accessLogs);
}
