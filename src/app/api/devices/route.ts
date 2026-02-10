import { NextResponse } from "next/server";
import { devices } from "@/lib/zt-data";

export async function GET() {
  return NextResponse.json(devices);
}
