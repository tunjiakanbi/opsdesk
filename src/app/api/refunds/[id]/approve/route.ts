import { getActor, handler } from "@/lib/server";
import { decideRefund } from "@/lib/refunds";

// PATCH /api/refunds/:id/approve — Supervisor only
export const PATCH = handler(async (request: Request, ctx: RouteContext<"/api/refunds/[id]/approve">) => {
  const { id } = await ctx.params;
  const actor = await getActor(request);
  return Response.json(await decideRefund(actor, id, "APPROVED"));
});
