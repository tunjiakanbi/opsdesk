// Converts Prisma records into the JSON shapes in src/lib/api.ts (server only).
import "server-only";
import { prisma } from "@/lib/prisma";

type RefundWithRelations = {
  id: string; number: number; orderId: string; amountCents: number; reason: string; note: string;
  status: "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "PROCESSED"; createdAt: Date;
  order: { orderNumber: string; customer: { name: string } };
  requestedBy: { id: string; name: string; role: "AGENT" | "SUPERVISOR" };
  approvedBy: { id: string; name: string; role: "AGENT" | "SUPERVISOR" } | null;
};

export const refundInclude = {
  order: { select: { orderNumber: true, customer: { select: { name: true } } } },
  requestedBy: { select: { id: true, name: true, role: true } },
  approvedBy: { select: { id: true, name: true, role: true } },
} as const;

export function toRefundDto(r: RefundWithRelations) {
  return {
    id: r.id,
    number: r.number,
    orderId: r.orderId,
    orderNumber: r.order.orderNumber,
    customerName: r.order.customer.name,
    amountCents: r.amountCents,
    reason: r.reason,
    note: r.note,
    status: r.status,
    createdAt: r.createdAt.toISOString(),
    requestedBy: r.requestedBy,
    approvedBy: r.approvedBy,
  };
}

export const noteInclude = {
  author: { select: { id: true, name: true, role: true } },
  order: { select: { orderNumber: true } },
} as const;

export function toNoteDto(n: {
  id: string; body: string; createdAt: Date;
  author: { id: string; name: string; role: "AGENT" | "SUPERVISOR" };
  order: { orderNumber: string } | null;
}) {
  return { id: n.id, body: n.body, createdAt: n.createdAt.toISOString(), orderNumber: n.order?.orderNumber ?? null, author: n.author };
}

/** Order count and lifetime value (non-cancelled orders, net of approved/processed refunds). */
export async function customerStats(customerIds: string[]) {
  const [orders, refunds] = await Promise.all([
    prisma.order.groupBy({
      by: ["customerId"],
      where: { customerId: { in: customerIds }, status: { not: "CANCELLED" } },
      _count: { _all: true },
      _sum: { totalCents: true },
      _max: { createdAt: true },
    }),
    prisma.refund.findMany({
      where: { status: { in: ["APPROVED", "PROCESSED"] }, order: { customerId: { in: customerIds } } },
      select: { amountCents: true, order: { select: { customerId: true } } },
    }),
  ]);
  const refunded = new Map<string, number>();
  for (const r of refunds) refunded.set(r.order.customerId, (refunded.get(r.order.customerId) ?? 0) + r.amountCents);
  const stats = new Map<string, { orderCount: number; lifetimeValueCents: number; lastOrderAt: string | null }>();
  for (const id of customerIds) stats.set(id, { orderCount: 0, lifetimeValueCents: 0, lastOrderAt: null });
  for (const o of orders) {
    stats.set(o.customerId, {
      orderCount: o._count._all,
      lifetimeValueCents: (o._sum.totalCents ?? 0) - (refunded.get(o.customerId) ?? 0),
      lastOrderAt: o._max.createdAt?.toISOString() ?? null,
    });
  }
  return stats;
}
