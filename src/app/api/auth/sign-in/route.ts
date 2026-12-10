import { handler } from "@/lib/server";
import { findUserForSignIn, publicUser, signInSchema, startSession } from "@/lib/auth";

// POST { role } signs in as that demo account; POST { email, password } checks the demo password.
export const POST = handler(async (request: Request) => {
  const input = signInSchema.parse(await request.json().catch(() => ({})));
  const user = await findUserForSignIn(input);
  return startSession(Response.json({ user: publicUser(user) }), user);
});
