import { NextResponse } from "next/server";
import { createTicket, listTickets } from "@/lib/supportTicket";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ tickets: listTickets() });
}

export async function POST(req: Request) {
  let body: {
    channel?: "chat" | "voice";
    customerName?: string;
    phone?: string;
    issue?: string;
    intent?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  if (!body.issue?.trim()) {
    return NextResponse.json({ error: "issue is required" }, { status: 400 });
  }
  const ticket = createTicket({
    channel: body.channel === "voice" ? "voice" : "chat",
    customerName: body.customerName,
    phone: body.phone,
    issue: body.issue,
    intent: body.intent ?? "unknown",
  });
  return NextResponse.json({ ticket }, { status: 201 });
}
