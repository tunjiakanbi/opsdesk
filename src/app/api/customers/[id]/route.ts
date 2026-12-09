import { prisma } from "@/lib/prisma";
import { handler, HttpError } from "@/lib/server";
import { customerStats, noteInclude, toNoteDto } from "@/lib/dto";

// GET /api/customers/:id — Customer 360: profile, full order history, support notes
export const GET = handler(async (_request: Request, ctx: RouteContext<"/api/customers/[id]">) => {
  const { id } = await ctx.params;
  const customer = await prisma.customer.findUnique({
    where: { id },
    include: {
      orders: { orderBy: { createdAt: "desc" } },
      notes: { include: noteInclude, orderBy: { createdAt: "desc" } },
    },
  });
  if (!customer) throw new HttpError(404, "Customer not found");
  const stats = (await customerStats([id])).get(id)!;
  return Response.json({
    id: customer.id,
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    createdAt: customer.createdAt.toISOString(),
    orderCount: stats.orderCount,
    lifetimeValueCents: stats.lifetimeValueCents,
    orders: customer.orders.map((o) => ({
      id: o.id, orderNumber: o.orderNumber, status: o.status, createdAt: o.createdAt.toISOString(), totalCents: o.totalCents,
    })),
    notes: customer.notes.map(toNoteDto),
  });
});
