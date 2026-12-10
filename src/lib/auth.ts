// Demo sign-in rules (server only).
import "server-only";
import { z } from "zod";
import type { User } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { HttpError } from "@/lib/server";
import { SESSION_COOKIE, SESSION_MAX_AGE, WHO_COOKIE, encodeJson, signSession, type WhoCookie } from "@/lib/session";

/** The demo accounts share one published password; it is shown on the sign-in screen. */
export const DEMO_PASSWORD = "opsdesk-demo";

export const signInSchema = z.union([
  z.object({ role: z.enum(["AGENT", "SUPERVISOR"]) }),
  z.object({ email: z.string().trim().email("Enter a valid email address"), password: z.string().min(1, "Enter your password") }),
]);

export async function findUserForSignIn(input: z.infer<typeof signInSchema>): Promise<User> {
  if ("role" in input) {
    const user = await prisma.user.findFirst({ where: { role: input.role }, orderBy: { createdAt: "asc" } });
    if (!user) throw new HttpError(500, "No demo users found. Run `npm run db:seed`.");
    return user;
  }
  const user = await prisma.user.findFirst({ where: { email: { equals: input.email, mode: "insensitive" } } });
  // Same message either way, so the form doesn't reveal which emails exist.
  if (!user || input.password !== DEMO_PASSWORD) throw new HttpError(401, "Email or password is incorrect.");
  return user;
}

export function publicUser(u: User) {
  return { id: u.id, name: u.name, email: u.email, role: u.role };
}

/** Sets the signed httpOnly session cookie and the display-only cookie on a response. */
export async function startSession(res: Response, user: User): Promise<Response> {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  const token = await signSession(user.id, user.role);
  const who: WhoCookie = { name: user.name, email: user.email, role: user.role };
  res.headers.append("Set-Cookie", `${SESSION_COOKIE}=${token}; Path=/; Max-Age=${SESSION_MAX_AGE}; HttpOnly; SameSite=Lax${secure}`);
  res.headers.append("Set-Cookie", `${WHO_COOKIE}=${encodeJson(who)}; Path=/; Max-Age=${SESSION_MAX_AGE}; SameSite=Lax${secure}`);
  return res;
}

export function endSession(res: Response): Response {
  for (const name of [SESSION_COOKIE, WHO_COOKIE]) res.headers.append("Set-Cookie", `${name}=; Path=/; Max-Age=0; SameSite=Lax`);
  return res;
}
