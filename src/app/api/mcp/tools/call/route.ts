import { NextResponse } from "next/server";
import { callTool, type ToolName } from "@/lib/tools";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    name?: ToolName;
    input?: unknown;
  };

  if (!body.name) {
    return NextResponse.json({ error: "Tool name is required." }, { status: 400 });
  }

  try {
    const output = callTool(body.name, body.input ?? {});

    return NextResponse.json({
      jsonrpc: "2.0",
      result: output,
    });
  } catch (error) {
    return NextResponse.json(
      {
        jsonrpc: "2.0",
        error: error instanceof Error ? error.message : "Tool call failed.",
      },
      { status: 400 },
    );
  }
}
