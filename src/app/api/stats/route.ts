import { NextResponse } from "next/server";
import { getStats } from "@/lib/zt-data";

export async function GET() {
  return NextResponse.json(getStats());
}
