import { getActor, handler } from "@/lib/server";
import { publicUser } from "@/lib/auth";

export const GET = handler(async (request: Request) => Response.json({ user: publicUser(await getActor(request)) }));
