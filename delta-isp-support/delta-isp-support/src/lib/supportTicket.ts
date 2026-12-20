import { randomUUID } from "crypto";

export type TicketStatus = "open" | "escalated" | "closed";

export interface SupportTicket {
  id: string;
  createdAt: string;
  channel: "chat" | "voice";
  customerName: string;
  phone: string;
  issue: string;
  intent: string;
  status: TicketStatus;
}

const store = new Map<string, SupportTicket>();

export function createTicket(input: {
  channel: "chat" | "voice";
  customerName?: string;
  phone?: string;
  issue: string;
  intent: string;
}): SupportTicket {
  const ticket: SupportTicket = {
    id: `DSP-${Date.now().toString(36).toUpperCase()}-${randomUUID().slice(0, 4).toUpperCase()}`,
    createdAt: new Date().toISOString(),
    channel: input.channel,
    customerName: input.customerName?.trim() || "অজানা",
    phone: input.phone?.trim() || "",
    issue: input.issue.trim(),
    intent: input.intent,
    status: "open",
  };
  store.set(ticket.id, ticket);
  return ticket;
}

export function getTicket(id: string): SupportTicket | undefined {
  return store.get(id);
}

export function listTickets(): SupportTicket[] {
  return [...store.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function escalateTicket(id: string): SupportTicket | undefined {
  const t = store.get(id);
  if (t) {
    t.status = "escalated";
    store.set(id, t);
  }
  return t;
}
