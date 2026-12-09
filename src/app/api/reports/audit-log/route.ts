import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handler, userLite } from "@/lib/server";
import { formatCents } from "@/lib/currency";

const Query = z.object({
  page: z.coerce.number().int().min(0).default(0),
  pageSize: z.coerce.number().int().min(1).max(100).default(25),
});

type Meta = {
  refundNumber?: number; orderNumber?: string | null; amountCents?: number; reason?: string;
  overAgentLimit?: boolean; customer?: string; comment?: string;
};

function summarize(action: string, m: Meta): string {
  const rf = m.refundNumber ? `RF-${String(m.refundNumber).padStart(4, "0")}` : "Refund";
  const amt = m.amountCents !== undefined ? formatCents(m.amountCents) : "";
  const on = m.orderNumber ? ` on ${m.orderNumber}` : "";
  switch (action) {
    case "REFUND_REQUESTED":
      return `${rf}: ${amt}${on}${m.overAgentLimit ? " over the $200.00 Agent limit, sent for approval" : ""}`;
    case "REFUND_ISSUED":
      return `${rf}: ${amt}${on} issued (${m.reason ?? "no reason"})`;
    case "REFUND_APPROVED":
      return `${rf}: approved ${amt}${on}`;
    case "REFUND_REJECTED":
      return `${rf}: rejected ${amt}${on}${m.comment ? ` (${m.comment})` : ""}`;
    case "REFUND_PROCESSED":
      return `${rf}: ${amt}${on} paid out`;
    case "NOTE_ADDED":
      return `Note added for ${m.customer ?? "customer"}${m.orderNumber ? ` (${m.orderNumber})` : ""}`;
    default:
      return action;
  }
}

// GET /api/reports/audit-log?page=&pageSize= — read-only, newest first
export const GET = handler(async (request: Request) => {
  const { page, pageSize } = Query.parse(Object.fromEntries(new URL(request.url).searchParams));
  const [total, logs] = await prisma.$transaction([
    prisma.auditLog.count(),
    prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, skip: page * pageSize, take: pageSize, include: { actor: userLite } }),
  ]);
  return Response.json({
    total,
    rows: logs.map((l) => ({
      id: l.id,
      createdAt: l.createdAt.toISOString(),
      actor: l.actor,
      action: l.action,
      entityType: l.entityType,
      entityId: l.entityId,
      summary: summarize(l.action, (l.metadata ?? {}) as Meta),
    })),
  });
});
