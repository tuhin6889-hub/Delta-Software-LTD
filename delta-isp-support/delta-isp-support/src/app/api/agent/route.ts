import { NextResponse } from "next/server";
import { agentReply, voiceReply } from "@/lib/agentBrain";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let body: { message?: string; channel?: "chat" | "voice" };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const message = typeof body.message === "string" ? body.message : "";
  const channel = body.channel === "voice" ? "voice" : "chat";
  if (!message.trim()) {
    return NextResponse.json({ error: "message is required" }, { status: 400 });
  }
  const reply = channel === "voice" ? voiceReply(message) : agentReply(message);
  return NextResponse.json(reply);
}
