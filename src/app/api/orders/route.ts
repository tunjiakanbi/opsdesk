import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handler } from "@/lib/server";
import type { Prisma } from "@/generated/prisma/client";

const Query = z.object({
  status: z.enum(["PENDING", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"]).optional(),
  q: z.string().trim().max(100).optional(),
  // ISO timestamps for the start/end of the selected local days
  from: z.iso.datetime({ offset: true }).optional(),
  to: z.iso.datetime({ offset: true }).optional(),
  page: z.coerce.number().int().min(0).default(0),
  pageSize: z.coerce.number().int().min(1).max(100).default(25),
  sort: z.enum(["orderNumber", "createdAt", "totalCents"]).default("createdAt"),
  order: z.enum(["asc", "desc"]).default("desc"),
});

// GET /api/orders?status=&q=&from=&to=&page=&pageSize=&sort=&order=
export const GET = handler(async (request: Request) => {
  const params = Object.fromEntries([...new URL(request.url).searchParams].filter(([, v]) => v !== ""));
  const { status, q, from, to, page, pageSize, sort, order } = Query.parse(params);

  const where: Prisma.OrderWhereInput = {
    ...(status ? { status } : {}),
    ...(q
      ? {
          OR: [
            { orderNumber: { contains: q, mode: "insensitive" } },
            { customer: { name: { contains: q, mode: "insensitive" } } },
            { customer: { email: { contains: q, mode: "insensitive" } } },
          ],
        }
      : {}),
    ...(from || to
      ? {
          createdAt: {
            ...(from ? { gte: new Date(from) } : {}),
            ...(to ? { lte: new Date(to) } : {}),
          },
        }
      : {}),
  };

  const [total, orders] = await prisma.$transaction([
    prisma.order.count({ where }),
    prisma.order.findMany({
      where,
      orderBy: { [sort]: order },
      skip: page * pageSize,
      take: pageSize,
      include: {
        customer: { select: { name: true, email: true } },
        _count: { select: { items: true } },
        refunds: { select: { amountCents: true, status: true } },
      },
    }),
  ]);

  return Response.json({
    total,
    rows: orders.map((o) => ({
      id: o.id,
      orderNumber: o.orderNumber,
      customerName: o.customer.name,
      customerEmail: o.customer.email,
      status: o.status,
      itemCount: o._count.items,
      refundCount: o.refunds.filter((r) => r.status !== "REJECTED").length,
      rejectedRefunds: o.refunds.filter((r) => r.status === "REJECTED").length,
      refundedCents: o.refunds.filter((r) => r.status !== "REJECTED").reduce((s, r) => s + r.amountCents, 0),
      pendingRefunds: o.refunds.filter((r) => r.status === "PENDING_APPROVAL").length,
      createdAt: o.createdAt.toISOString(),
      totalCents: o.totalCents,
    })),
  });
});
