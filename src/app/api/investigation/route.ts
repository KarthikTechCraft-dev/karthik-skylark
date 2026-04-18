import { NextResponse } from "next/server";
import { runMorningInvestigation } from "@/lib/investigation";

export async function GET() {
  return NextResponse.json(runMorningInvestigation());
}
