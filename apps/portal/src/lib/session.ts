import "server-only";
import { getIronSession, type SessionOptions } from "iron-session";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export type SessionData = { userId?: number; email?: string };

export const SESSION_COOKIE = "northwind_session";

const options: SessionOptions = {
  cookieName: SESSION_COOKIE,
  password: process.env.SESSION_SECRET ?? "dev-only-secret-change-me-at-least-32-characters",
  ttl: 60 * 30, // 30 minutes, so long runs must handle session expiry
  cookieOptions: { secure: process.env.NODE_ENV === "production" && process.env.INSECURE_COOKIES !== "1" },
};

export async function getSession() {
  return getIronSession<SessionData>(await cookies(), options);
}

/** Use at the top of anything that needs a signed-in user. */
export async function requireUser() {
  const session = await getSession();
  if (!session.userId) redirect("/login");
  return { id: session.userId, email: session.email ?? "" };
}
