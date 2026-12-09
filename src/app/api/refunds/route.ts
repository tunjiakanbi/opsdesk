import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getActor, handler } from "@/lib/server";
import { refundInclude, toRefundDto } from "@/lib/dto";
import { CreateRefund, createRefund } from "@/lib/refunds";

const Query = z.object({ status: z.enum(["PENDING_APPROVAL", "APPROVED", "REJECTED", "PROCESSED"]).optional() });

// GET /api/refunds?status=PENDING_APPROVAL
export const GET = handler(async (request: Request) => {
  const { status } = Query.parse(Object.fromEntries(new URL(request.url).searchParams));
  const refunds = await prisma.refund.findMany({
    where: status ? { status } : undefined,
    include: refundInclude,
    orderBy: status === "PENDING_APPROVAL" ? { createdAt: "asc" } : { createdAt: "desc" },
    take: 200,
  });
  return Response.json({ rows: refunds.map(toRefundDto), total: refunds.length });
});

// POST /api/refunds — Agent refunds over $200.00 are forced to PENDING_APPROVAL
export const POST = handler(async (request: Request) => {
  const input = CreateRefund.parse(await request.json());
  const actor = await getActor(request);
  const refund = await createRefund(actor, input);
  return Response.json(refund, { status: 201 });
});
