// Refund business rules (server only). Shared by the API routes so the rules live in one place.
import "server-only";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { HttpError } from "@/lib/server";
import { AGENT_REFUND_LIMIT_CENTS } from "@/lib/currency";
import { REFUND_REASONS } from "@/lib/refund-reasons";
import { refundInclude, toRefundDto } from "@/lib/dto";
import { Prisma, type User } from "@/generated/prisma/client";

export const CreateRefund = z.object({
  orderId: z.string().min(1),
  amountCents: z.number().int("Amount must be in whole cents").positive("Refund amount must be more than $0.00"),
  reason: z.enum(REFUND_REASONS, { message: "Choose a reason" }),
  note: z.string().trim().max(1000).default(""),
  items: z.array(z.object({ orderItemId: z.string(), quantity: z.number().int().positive() })).default([]),
});

/**
 * Creates a refund. Server-side half of the dual enforcement rule:
 * an AGENT refund over $200.00 (20000 cents) is always forced to PENDING_APPROVAL,
 * whatever the client sent, and the audit record is written in the same transaction.
 */
export async function createRefund(actor: User, input: z.infer<typeof CreateRefund>) {
  const needsApproval = actor.role === "AGENT" && input.amountCents > AGENT_REFUND_LIMIT_CENTS;
  const status = needsApproval ? "PENDING_APPROVAL" : "APPROVED";

  try {
    const refund = await prisma.$transaction(
      async (tx) => {
        const order = await tx.order.findUnique({
          where: { id: input.orderId },
          include: { refunds: { select: { amountCents: true, status: true } }, items: { select: { id: true, name: true, quantity: true } } },
        });
        if (!order) throw new HttpError(404, "Order not found");

        const committed = order.refunds.filter((r) => r.status !== "REJECTED").reduce((s, r) => s + r.amountCents, 0);
        const refundable = order.totalCents - committed;
        if (input.amountCents > refundable) {
          throw new HttpError(422, `Amount is more than the $${(refundable / 100).toFixed(2)} still refundable on this order`);
        }
        for (const item of input.items) {
          const line = order.items.find((i) => i.id === item.orderItemId);
          if (!line) throw new HttpError(400, "Selected item is not on this order");
          if (item.quantity > line.quantity) throw new HttpError(400, `Quantity for ${line.name} is more than was ordered`);
        }

        const created = await tx.refund.create({
          data: {
            orderId: order.id,
            requestedById: actor.id,
            approvedById: actor.role === "SUPERVISOR" ? actor.id : null,
            amountCents: input.amountCents,
            reason: input.reason,
            note: input.note,
            status,
          },
          include: refundInclude,
        });
        await tx.auditLog.create({
          data: {
            actorId: actor.id,
            action: needsApproval ? "REFUND_REQUESTED" : "REFUND_ISSUED",
            entityType: "Refund",
            entityId: created.id,
            metadata: {
              refundNumber: created.number,
              orderNumber: order.orderNumber,
              amountCents: input.amountCents,
              reason: input.reason,
              overAgentLimit: needsApproval,
              items: input.items.map((i) => ({ ...i, name: order.items.find((l) => l.id === i.orderItemId)?.name })),
            },
          },
        });
        return created;
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
    return toRefundDto(refund);
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2034") {
      throw new HttpError(409, "This order was refunded by someone else just now. Refresh and try again.");
    }
    throw err;
  }
}

/** Supervisor decision on a PENDING_APPROVAL refund. */
export async function decideRefund(actor: User, refundId: string, decision: "APPROVED" | "REJECTED", comment?: string) {
  if (actor.role !== "SUPERVISOR") throw new HttpError(403, "Only a Supervisor can approve or reject refunds");

  const refund = await prisma.$transaction(async (tx) => {
    // Conditional update: only succeeds if the refund is still pending (prevents double decisions).
    const { count } = await tx.refund.updateMany({
      where: { id: refundId, status: "PENDING_APPROVAL" },
      data: { status: decision, approvedById: actor.id },
    });
    if (count === 0) {
      const exists = await tx.refund.findUnique({ where: { id: refundId }, select: { status: true } });
      if (!exists) throw new HttpError(404, "Refund not found");
      throw new HttpError(409, `This refund is already ${exists.status.replace("_", " ").toLowerCase()}`);
    }
    const updated = await tx.refund.findUniqueOrThrow({ where: { id: refundId }, include: refundInclude });
    await tx.auditLog.create({
      data: {
        actorId: actor.id,
        action: decision === "APPROVED" ? "REFUND_APPROVED" : "REFUND_REJECTED",
        entityType: "Refund",
        entityId: refundId,
        metadata: {
          refundNumber: updated.number,
          orderNumber: updated.order.orderNumber,
          amountCents: updated.amountCents,
          reason: updated.reason,
          ...(comment ? { comment } : {}),
        },
      },
    });
    return updated;
  });
  return toRefundDto(refund);
}
