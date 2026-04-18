import { NextResponse } from "next/server";
import { listTools } from "@/lib/tools";

export async function GET() {
  return NextResponse.json({
    protocol: "mcp-style-json-rpc",
    tools: listTools(),
  });
}
