import { z } from "zod";
import { getActor, handler } from "@/lib/server";
import { decideRefund } from "@/lib/refunds";

const Body = z.object({ comment: z.string().trim().max(500).optional() });

// PATCH /api/refunds/:id/reject — Supervisor only, optional comment for the audit log
export const PATCH = handler(async (request: Request, ctx: RouteContext<"/api/refunds/[id]/reject">) => {
  const { id } = await ctx.params;
  const { comment } = Body.parse(await request.json().catch(() => ({})));
  const actor = await getActor(request);
  return Response.json(await decideRefund(actor, id, "REJECTED", comment));
});
