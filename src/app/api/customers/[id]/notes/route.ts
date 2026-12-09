import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getActor, handler, HttpError } from "@/lib/server";
import { noteInclude, toNoteDto } from "@/lib/dto";

const Body = z.object({
  body: z.string().trim().min(1, "Note can't be empty").max(2000, "Note is too long (2,000 characters max)"),
  orderId: z.string().min(1).optional(),
});

// POST /api/customers/:id/notes — append a timestamped support note (optionally tied to an order)
export const POST = handler(async (request: Request, ctx: RouteContext<"/api/customers/[id]/notes">) => {
  const { id } = await ctx.params;
  const { body, orderId } = Body.parse(await request.json());
  const actor = await getActor(request);

  const customer = await prisma.customer.findUnique({ where: { id }, select: { id: true, name: true } });
  if (!customer) throw new HttpError(404, "Customer not found");
  if (orderId) {
    const order = await prisma.order.findFirst({ where: { id: orderId, customerId: id }, select: { id: true } });
    if (!order) throw new HttpError(400, "That order does not belong to this customer");
  }

  const note = await prisma.$transaction(async (tx) => {
    const created = await tx.supportNote.create({
      data: { customerId: id, orderId: orderId ?? null, authorId: actor.id, body },
      include: noteInclude,
    });
    await tx.auditLog.create({
      data: {
        actorId: actor.id,
        action: "NOTE_ADDED",
        entityType: "SupportNote",
        entityId: created.id,
        metadata: { customer: customer.name, orderNumber: created.order?.orderNumber ?? null },
      },
    });
    return created;
  });

  return Response.json(toNoteDto(note), { status: 201 });
});
