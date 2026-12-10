import { handler } from "@/lib/server";
import { endSession } from "@/lib/auth";

export const POST = handler(async () => endSession(Response.json({ ok: true })));
