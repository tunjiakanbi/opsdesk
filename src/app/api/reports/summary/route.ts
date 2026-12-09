import { prisma } from "@/lib/prisma";
import { handler } from "@/lib/server";

// GET /api/reports/summary — KPI cards
export const GET = handler(async () => {
  const groups = await prisma.refund.groupBy({ by: ["status"], _count: { _all: true }, _sum: { amountCents: true } });
  const get = (s: string) => groups.find((g) => g.status === s);
  const sum = (s: string) => get(s)?._sum.amountCents ?? 0;
  const count = (s: string) => get(s)?._count._all ?? 0;
  return Response.json({
    // Money that has gone (or is going) back to customers
    refundVolumeCents: sum("APPROVED") + sum("PROCESSED"),
    pendingApprovals: count("PENDING_APPROVAL"),
    pendingApprovalCents: sum("PENDING_APPROVAL"),
    processedCount: count("PROCESSED"),
    approvedCount: count("APPROVED"),
    rejectedCount: count("REJECTED"),
  });
});
