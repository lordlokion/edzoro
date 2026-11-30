import crypto from "crypto";
import type { AuthToken, AuthTokenKind, DB } from "@/lib/app/types";

/** Raw tokens are high entropy and only ever appear in the email link. */
export function hashAuthToken(raw: string) {
  return crypto.createHash("sha256").update(raw).digest("hex");
}

function newTokenId() {
  return `tok_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Creates a single-use token for email verification or password reset.
 * Mutates the database; call inside `updateDb`.
 */
export function createAuthToken(
  db: DB,
  userId: string,
  kind: AuthTokenKind,
  ttlMinutes: number,
) {
  // Only one live token per user and kind, so resending invalidates old links.
  db.authTokens = db.authTokens.filter(
    (t) => !(t.userId === userId && t.kind === kind && !t.usedAt),
  );

  const raw = crypto.randomBytes(32).toString("hex");
  const now = new Date();
  db.authTokens.unshift({
    id: newTokenId(),
    userId,
    kind,
    tokenHash: hashAuthToken(raw),
    createdAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + ttlMinutes * 60_000).toISOString(),
  });
  return raw;
}

export function findValidAuthToken(db: DB, raw: string, kind: AuthTokenKind) {
  if (!raw || raw.length < 32) return undefined;
  const tokenHash = hashAuthToken(raw);
  return db.authTokens.find(
    (t) =>
      t.kind === kind &&
      t.tokenHash === tokenHash &&
      !t.usedAt &&
      new Date(t.expiresAt).getTime() > Date.now(),
  );
}

export function consumeAuthToken(db: DB, token: AuthToken) {
  const row = db.authTokens.find((t) => t.id === token.id);
  if (row) row.usedAt = new Date().toISOString();
}

/** Prevents an impatient "resend" click from minting several live links. */
export function tokenIssuedWithin(
  db: DB,
  userId: string,
  kind: AuthTokenKind,
  minutes: number,
) {
  const cutoff = Date.now() - minutes * 60_000;
  return db.authTokens.some(
    (t) => t.userId === userId && t.kind === kind && new Date(t.createdAt).getTime() > cutoff,
  );
}

export function pruneAuthTokens(db: DB) {
  const now = Date.now();
  db.authTokens = db.authTokens.filter(
    (t) => new Date(t.expiresAt).getTime() > now || Boolean(t.usedAt),
  );
  // Keep used rows for a day so repeat clicks give a clear "already used" state.
  const cutoff = now - 24 * 60 * 60 * 1000;
  db.authTokens = db.authTokens.filter(
    (t) => !t.usedAt || new Date(t.usedAt).getTime() > cutoff,
  );
}
