// Shared helpers for Route Handlers (server only).
import "server-only";
import { connection } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import type { Role } from "@/generated/prisma/enums";

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

/** Wraps a handler: marks it request-time (no build prerender), maps errors to JSON. */
export function handler<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A): Promise<Response> => {
    await connection();
    try {
      return await fn(...args);
    } catch (err) {
      if (err instanceof HttpError) return Response.json({ error: err.message }, { status: err.status });
      if (err instanceof z.ZodError) {
        return Response.json({ error: err.issues.map((i) => i.message).join("; ") }, { status: 400 });
      }
      console.error(err);
      return Response.json({ error: "Something went wrong. Please try again." }, { status: 500 });
    }
  };
}

/**
 * Demo identity. There is no login: the role switcher sends x-opsdesk-role and we act as the
 * seeded user with that role. Every permission check uses the user's role from the database.
 */
export async function getActor(request: Request) {
  const header = request.headers.get("x-opsdesk-role");
  const role: Role = header === "SUPERVISOR" ? "SUPERVISOR" : "AGENT";
  const user = await prisma.user.findFirst({ where: { role }, orderBy: { createdAt: "asc" } });
  if (!user) throw new HttpError(500, "No demo users found. Run `npx prisma db seed`.");
  return user;
}

export const userLite = { select: { id: true, name: true, role: true } } as const;

export function iso(d: Date) {
  return d.toISOString();
}
