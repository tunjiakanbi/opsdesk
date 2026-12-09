import { prisma } from "@/lib/prisma";
import { handler, HttpError } from "@/lib/server";
import { customerStats, noteInclude, refundInclude, toNoteDto, toRefundDto } from "@/lib/dto";

// GET /api/orders/:id — everything the Order Detail Drawer shows
export const GET = handler(async (_request: Request, ctx: RouteContext<"/api/orders/[id]">) => {
  const { id } = await ctx.params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      customer: true,
      items: { orderBy: { name: "asc" } },
      refunds: { include: refundInclude, orderBy: { createdAt: "desc" } },
      notes: { include: noteInclude, orderBy: { createdAt: "desc" } },
    },
  });
  if (!order) throw new HttpError(404, "Order not found");

  const stats = (await customerStats([order.customerId])).get(order.customerId)!;
  const committed = order.refunds
    .filter((r) => r.status !== "REJECTED")
    .reduce((sum, r) => sum + r.amountCents, 0);

  return Response.json({
    id: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
    createdAt: order.createdAt.toISOString(),
    totalCents: order.totalCents,
    refundableCents: Math.max(0, order.totalCents - committed),
    customer: {
      id: order.customer.id,
      name: order.customer.name,
      email: order.customer.email,
      phone: order.customer.phone,
      orderCount: stats.orderCount,
      lifetimeValueCents: stats.lifetimeValueCents,
    },
    items: order.items.map(({ id, sku, name, quantity, unitPriceCents }) => ({ id, sku, name, quantity, unitPriceCents })),
    refunds: order.refunds.map(toRefundDto),
    notes: order.notes.map(toNoteDto),
  });
});
