import crypto from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getDb, updateDb } from "@/lib/app/store";
import { verifyPassword } from "@/lib/app/password";
import { homeFor, isActive } from "@/lib/app/access";
import type { Role, User } from "@/lib/app/types";

const COOKIE = "edzoro_session";
const SECRET = process.env.EDZORO_SESSION_SECRET || "edzoro-dev-session-secret";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

type SessionPayload = { sub: string; role: Role; exp: number; ver?: number };

function b64url(input: string) {
  return Buffer.from(input).toString("base64url");
}

function sign(value: string) {
  return crypto.createHmac("sha256", SECRET).update(value).digest("base64url");
}

function createToken(payload: SessionPayload) {
  const body = b64url(JSON.stringify(payload));
  return `${body}.${sign(body)}`;
}

function readToken(token: string): SessionPayload | null {
  const [body, signature] = token.split(".");
  if (!body || !signature) return null;
  const expected = sign(body);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as SessionPayload;
    if (!payload.exp || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

export async function startSession(user: User) {
  const token = createToken({
    sub: user.id,
    role: user.role,
    exp: Date.now() + MAX_AGE * 1000,
    ver: user.sessionVersion ?? 0,
  });
  const store = await cookies();
  store.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function endSession() {
  const store = await cookies();
  store.delete(COOKIE);
}

export async function getSessionUser(): Promise<User | null> {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (!token) return null;
  const payload = readToken(token);
  if (!payload) return null;
  const db = await getDb();
  const user = db.users.find((u) => u.id === payload.sub) ?? null;
  if (!user || !isActive(user)) return null;
  if ((payload.ver ?? 0) !== (user.sessionVersion ?? 0)) return null;
  return user;
}

/** Server-side guard for app pages. */
export async function requireUser(role?: Role): Promise<User> {
  const user = await getSessionUser();
  if (!user) redirect("/app/login");
  if (role && user.role !== role) redirect(homeFor(user.role));
  return user;
}

export async function authenticate(email: string, password: string): Promise<User | null> {
  const db = await getDb();
  const user = db.users.find(
    (u) => u.email.toLowerCase() === email.trim().toLowerCase(),
  );
  if (!user) return null;
  if (!verifyPassword(password, user.passwordHash)) return null;
  await updateDb(() => undefined);
  return user;
}
