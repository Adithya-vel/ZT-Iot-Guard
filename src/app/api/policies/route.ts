import { NextResponse } from "next/server";
import { policies } from "@/lib/zt-data";

export async function GET() {
  return NextResponse.json(policies);
}
