import { prisma } from "@/lib/prisma";
import { handler } from "@/lib/server";
import { customerStats } from "@/lib/dto";

// GET /api/customers?q= — directory with order counts and lifetime value
export const GET = handler(async (request: Request) => {
  const q = new URL(request.url).searchParams.get("q")?.trim();
  const customers = await prisma.customer.findMany({
    where: q
      ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }] }
      : undefined,
    orderBy: { name: "asc" },
  });
  const stats = await customerStats(customers.map((c) => c.id));
  const rows = customers
    .map((c) => ({ id: c.id, name: c.name, email: c.email, ...stats.get(c.id)! }))
    .sort((a, b) => (b.lastOrderAt ?? "").localeCompare(a.lastOrderAt ?? ""));
  return Response.json({ rows, total: rows.length });
});
