// Shared helpers for Route Handlers (server only).
import "server-only";
import { connection } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE, readCookie, verifySession } from "@/lib/session";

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
 * The signed-in user, from the signed session cookie. Every permission check uses this user's role
 * as stored in the database, never anything the browser sends.
 */
export async function getActor(request: Request) {
  const session = await verifySession(readCookie(request.headers.get("cookie"), SESSION_COOKIE));
  if (!session) throw new HttpError(401, "Your session has ended. Sign in again.");
  const user = await prisma.user.findUnique({ where: { id: session.uid } });
  if (!user) throw new HttpError(401, "Your account was not found. Sign in again.");
  return user;
}

export const userLite = { select: { id: true, name: true, role: true } } as const;

export function iso(d: Date) {
  return d.toISOString();
}
