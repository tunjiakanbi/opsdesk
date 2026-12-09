// Seeds OpsDesk with realistic, repeatable demo data:
// 2 users (1 AGENT, 1 SUPERVISOR), 15 customers, 60 orders across every status,
// 10 refunds (3 PENDING_APPROVAL over $200.00), support notes and matching audit log entries.
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, type OrderStatus, type RefundStatus } from "../src/generated/prisma/client";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DIRECT_URL ?? process.env.DATABASE_URL! }),
});

// Small deterministic PRNG so every seed run produces the same data.
let state = 42;
function rand(): number {
  state = (state * 1664525 + 1013904223) % 4294967296;
  return state / 4294967296;
}
const pick = <T,>(list: readonly T[]): T => list[Math.floor(rand() * list.length)];
const between = (min: number, max: number) => Math.floor(rand() * (max - min + 1)) + min;

const CUSTOMERS = [
  ["Sarah Chen", "sarah.chen@northwind.io", "(612) 555-0142"],
  ["Marcus Johnson", "marcus.j@brightline.co", "(651) 555-0178"],
  ["Priya Raman", "priya.raman@lumen.dev", "(763) 555-0113"],
  ["Diego Alvarez", "dalvarez@harborgoods.com", "(952) 555-0190"],
  ["Emily Novak", "emily.novak@fernway.org", "(612) 555-0127"],
  ["Kwame Mensah", "kwame@mensahstudio.com", "(651) 555-0165"],
  ["Hannah Schultz", "h.schultz@alpinecraft.de", "(763) 555-0101"],
  ["Tomás Ortega", "tomas.ortega@solmail.mx", "(952) 555-0156"],
  ["Aisha Bello", "aisha.bello@kanoworks.ng", "(612) 555-0183"],
  ["Liam O'Connor", "liam.oconnor@cliffside.ie", "(651) 555-0139"],
  ["Mei Tanaka", "mei.tanaka@koyo.jp", "(763) 555-0174"],
  ["Ravi Patel", "ravi.patel@meridianlabs.com", "(952) 555-0122"],
  ["Grace Whitfield", "grace@whitfieldandco.com", "(612) 555-0108"],
  ["Noah Lindqvist", "noah.l@nordstil.se", "(651) 555-0196"],
  ["Fatima Haddad", "fatima.haddad@cedarline.co", "(763) 555-0147"],
] as const;

const PRODUCTS = [
  ["CHR-ERG-01", "Ergonomic Office Chair", 18900],
  ["ARM-DUO-02", "Monitor Arm, Dual", 7990],
  ["DCK-USBC-03", "USB-C Docking Station", 4350],
  ["DSK-STD-04", "Standing Desk Frame", 34900],
  ["KBD-MEC-05", "Mechanical Keyboard", 12900],
  ["MSE-WRL-06", "Wireless Mouse", 3999],
  ["LMP-LED-07", "LED Desk Lamp", 5400],
  ["CAM-HD-08", "1080p Webcam", 6999],
  ["HDS-NC-09", "Noise-Cancelling Headset", 21900],
  ["MON-27-10", '27" 4K Monitor', 42900],
  ["MAT-DSK-11", "Felt Desk Mat", 2900],
  ["CBL-KIT-12", "Cable Management Kit", 1899],
] as const;

// 60 orders spread across every status, newest first.
const STATUS_PLAN: OrderStatus[] = [
  ...Array<OrderStatus>(12).fill("PENDING"),
  ...Array<OrderStatus>(12).fill("PROCESSING"),
  ...Array<OrderStatus>(14).fill("SHIPPED"),
  ...Array<OrderStatus>(16).fill("DELIVERED"),
  ...Array<OrderStatus>(6).fill("CANCELLED"),
];

const NOW = new Date("2026-12-09T15:00:00Z").getTime();
const HOUR = 3600 * 1000;

async function main() {
  // Reset in dependency order so the seed can be re-run.
  // RESTART IDENTITY also resets the refund number sequence, so refunds start at RF-0001.
  await prisma.$executeRawUnsafe(
    'TRUNCATE "AuditLog", "SupportNote", "Refund", "OrderItem", "Order", "Customer", "User" RESTART IDENTITY CASCADE',
  );

  const agent = await prisma.user.create({ data: { name: "Maya Patel", email: "maya.patel@opsdesk.dev", role: "AGENT" } });
  const supervisor = await prisma.user.create({ data: { name: "Daniel Brooks", email: "daniel.brooks@opsdesk.dev", role: "SUPERVISOR" } });

  const customers = [];
  for (const [i, [name, email, phone]] of CUSTOMERS.entries()) {
    customers.push(
      await prisma.customer.create({ data: { name, email, phone, createdAt: new Date(NOW - (400 - i * 17) * 24 * HOUR) } }),
    );
  }

  // Shuffle the status plan deterministically
  const statuses = [...STATUS_PLAN].sort(() => rand() - 0.5);
  const orders = [];
  for (let i = 0; i < 60; i++) {
    const number = 10427 - i;
    // First order mirrors the Figma prototype exactly
    const isFocus = i === 0;
    const customer = customers[(i * 7) % customers.length]; // i=0 → Sarah Chen
    const lineItems = isFocus
      ? [PRODUCTS[0], PRODUCTS[1], PRODUCTS[2]].map((p) => ({ product: p, quantity: 1 }))
      : Array.from({ length: between(1, 3) }, () => ({ product: pick(PRODUCTS), quantity: between(1, 2) }));
    // Merge duplicate products
    const merged = new Map<string, { product: (typeof PRODUCTS)[number]; quantity: number }>();
    for (const li of lineItems) {
      const prev = merged.get(li.product[0]);
      merged.set(li.product[0], { product: li.product, quantity: (prev?.quantity ?? 0) + li.quantity });
    }
    const items = [...merged.values()];
    const totalCents = items.reduce((sum, li) => sum + li.product[2] * li.quantity, 0);
    const createdAt = new Date(NOW - (i * 11 + between(0, 6)) * HOUR - 5 * HOUR);
    const order = await prisma.order.create({
      data: {
        orderNumber: `ORD-${number}`,
        customerId: customer.id,
        status: isFocus ? "PROCESSING" : statuses[i],
        totalCents,
        createdAt,
        items: {
          create: items.map((li) => ({ sku: li.product[0], name: li.product[1], quantity: li.quantity, unitPriceCents: li.product[2] })),
        },
      },
    });
    orders.push(order);
  }

  // Refunds: 3 pending over $200.00, 3 approved, 2 processed, 2 rejected (Agents only need approval over $200.00).
  const bigOrders = orders.filter((o, i) => i > 0 && o.totalCents > 35000 && o.status !== "CANCELLED");
  const smallOrders = orders.filter((o, i) => i > 0 && o.totalCents >= 7000 && o.totalCents <= 30000 && o.status !== "CANCELLED");
  if (bigOrders.length < 6 || smallOrders.length < 3) throw new Error("Seed data does not have enough orders for the refund plan");
  const refundPlan: { order: (typeof orders)[number]; amountCents: number; reason: string; note: string; status: RefundStatus; hoursAgo: number }[] = [
    { order: bigOrders[0], amountCents: 24500, reason: "Item not as described", note: "Customer reports finish does not match listing photos.", status: "PENDING_APPROVAL", hoursAgo: 5 },
    { order: bigOrders[1], amountCents: 28999, reason: "Wrong item shipped", note: "Received the single monitor arm instead of the dual.", status: "PENDING_APPROVAL", hoursAgo: 25 },
    { order: bigOrders[2], amountCents: 30000, reason: "Cancelled after shipment", note: "Customer cancelled; carrier return label sent.", status: "PENDING_APPROVAL", hoursAgo: 46 },
    { order: orders[0], amountCents: 1200, reason: "Shipping delay credit", note: "Goodwill credit for late dispatch.", status: "APPROVED", hoursAgo: 28 },
    { order: smallOrders[0], amountCents: 3500, reason: "Damaged on arrival", note: "Lamp shade cracked; photo on file.", status: "APPROVED", hoursAgo: 70 },
    { order: bigOrders[3], amountCents: 21500, reason: "Item not as described", note: "Approved by Supervisor after review.", status: "APPROVED", hoursAgo: 90 },
    { order: smallOrders[1], amountCents: 2900, reason: "Duplicate charge", note: "Duplicate card authorisation.", status: "PROCESSED", hoursAgo: 120 },
    { order: smallOrders[2], amountCents: 6999, reason: "Damaged on arrival", note: "Webcam lens scratched.", status: "PROCESSED", hoursAgo: 150 },
    { order: bigOrders[4], amountCents: 31000, reason: "Duplicate request", note: "Already refunded under an earlier request.", status: "REJECTED", hoursAgo: 60 },
    { order: bigOrders[5], amountCents: 22000, reason: "Customer changed mind", note: "Outside the 30-day return window.", status: "REJECTED", hoursAgo: 100 },
  ];

  for (const r of refundPlan.sort((a, b) => b.hoursAgo - a.hoursAgo)) {
    const createdAt = new Date(NOW - r.hoursAgo * HOUR);
    const needsApproval = r.amountCents > 20000;
    const decided = r.status !== "PENDING_APPROVAL";
    // Whoever decided: the Supervisor for anything over the limit (approved or rejected), nobody for auto-approved refunds
    const approvedById = decided && needsApproval ? supervisor.id : null;
    const refund = await prisma.refund.create({
      data: {
        orderId: r.order.id,
        requestedById: agent.id,
        approvedById,
        amountCents: r.amountCents,
        reason: r.reason,
        note: r.note,
        status: r.status,
        createdAt,
      },
    });
    const base = { entityType: "Refund", entityId: refund.id };
    const meta = { orderNumber: r.order.orderNumber, amountCents: r.amountCents, reason: r.reason, refundNumber: refund.number };
    await prisma.auditLog.create({
      data: {
        ...base,
        actorId: agent.id,
        action: needsApproval ? "REFUND_REQUESTED" : "REFUND_ISSUED",
        metadata: { ...meta, overAgentLimit: needsApproval },
        createdAt,
      },
    });
    if (decided && needsApproval) {
      await prisma.auditLog.create({
        data: {
          ...base,
          actorId: supervisor.id,
          action: r.status === "REJECTED" ? "REFUND_REJECTED" : "REFUND_APPROVED",
          metadata: meta,
          createdAt: new Date(createdAt.getTime() + 2 * HOUR),
        },
      });
    }
    if (r.status === "PROCESSED") {
      await prisma.auditLog.create({
        data: { ...base, actorId: supervisor.id, action: "REFUND_PROCESSED", metadata: meta, createdAt: new Date(createdAt.getTime() + 20 * HOUR) },
      });
    }
  }

  // Support notes
  const NOTES = [
    [0, 0, "Customer called about the chair delivery date. Advised 3–5 business days.", 30],
    [0, 0, "Monitor arm arrived with a bent clamp. Customer sent photos by email.", 26],
    [1, 1, "Asked to combine two pending orders into one shipment.", 40],
    [2, null, "Prefers email over phone for updates.", 300],
    [4, 4, "Requested invoice with company VAT number.", 80],
    [7, null, "VIP account; escalate delivery issues to Supervisor.", 500],
  ] as const;
  for (const [ci, oi, body, hoursAgo] of NOTES) {
    const customer = customers[ci];
    const order = oi === null ? null : orders.find((o) => o.customerId === customer.id) ?? null;
    const note = await prisma.supportNote.create({
      data: { customerId: customer.id, orderId: order?.id ?? null, authorId: agent.id, body, createdAt: new Date(NOW - hoursAgo * HOUR) },
    });
    await prisma.auditLog.create({
      data: {
        actorId: agent.id, action: "NOTE_ADDED", entityType: "SupportNote", entityId: note.id,
        metadata: { customer: customer.name, orderNumber: order?.orderNumber ?? null }, createdAt: note.createdAt,
      },
    });
  }

  const counts = await Promise.all([prisma.user.count(), prisma.customer.count(), prisma.order.count(), prisma.refund.count(), prisma.refund.count({ where: { status: "PENDING_APPROVAL", amountCents: { gt: 20000 } } })]);
  console.log(`Seeded users=${counts[0]} customers=${counts[1]} orders=${counts[2]} refunds=${counts[3]} pendingOver200=${counts[4]}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
