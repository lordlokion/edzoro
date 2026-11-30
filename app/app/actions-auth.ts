"use server";

import { redirect } from "next/navigation";
import { updateDb } from "@/lib/app/store";
import { hashPassword } from "@/lib/app/password";
import { notify, notifyAdmins } from "@/lib/app/notify";
import {
  consumeAuthToken,
  createAuthToken,
  findValidAuthToken,
  pruneAuthTokens,
  tokenIssuedWithin,
} from "@/lib/app/tokens";
import { emailPreviewEnabled, sendPasswordResetEmail, sendVerificationEmail } from "@/lib/app/email";

function previewQuery(previewUrl?: string) {
  return previewUrl && emailPreviewEnabled()
    ? `&preview=${encodeURIComponent(previewUrl)}`
    : "";
}

export async function verifyEmailAction(formData: FormData) {
  const raw = String(formData.get("token") || "");

  const result = await updateDb((db) => {
    pruneAuthTokens(db);
    const token = findValidAuthToken(db, raw, "verify");
    if (!token) return "invalid" as const;
    const user = db.users.find((u) => u.id === token.userId);
    if (!user) return "invalid" as const;

    if (!user.emailVerifiedAt) {
      user.emailVerifiedAt = new Date().toISOString();
      consumeAuthToken(db, token);
      notify(db, {
        userId: user.id,
        kind: "message",
        title: "Email verified",
        body: "Your email is confirmed. An admin will approve your account and assign a mentor.",
        href: "/app/login",
      });
      notifyAdmins(db, {
        kind: "message",
        title: `Email verified — ${user.name}`,
        body: "This student is ready for approval and mentor assignment.",
        href: "/app/admin",
      });
    } else {
      consumeAuthToken(db, token);
    }
    return "verified" as const;
  });

  if (result === "invalid") redirect("/app/verify-email?error=invalid");
  redirect("/app/login?verified=1");
}

export async function resendVerificationAction(formData: FormData) {
  const email = String(formData.get("email") || "").trim().toLowerCase();

  const payload = await updateDb((db) => {
    pruneAuthTokens(db);
    const user = db.users.find((u) => u.email.toLowerCase() === email);
    if (!user || user.emailVerifiedAt) return null;
    if (tokenIssuedWithin(db, user.id, "verify", 2)) return null;
    const raw = createAuthToken(db, user.id, "verify", 24 * 60);
    return { user, raw };
  });

  if (!payload) redirect("/app/resend-verification?sent=1");

  const mail = await sendVerificationEmail(payload.user, payload.raw);
  redirect(`/app/resend-verification?sent=1${previewQuery(mail.previewUrl)}`);
}

export async function forgotPasswordAction(formData: FormData) {
  const email = String(formData.get("email") || "").trim().toLowerCase();

  const payload = await updateDb((db) => {
    pruneAuthTokens(db);
    const user = db.users.find((u) => u.email.toLowerCase() === email);
    if (!user || (user.status ?? "active") === "rejected") return null;
    if (tokenIssuedWithin(db, user.id, "reset", 2)) return null;
    const raw = createAuthToken(db, user.id, "reset", 60);
    return { user, raw };
  });

  if (!payload) redirect("/app/forgot-password?sent=1");

  const mail = await sendPasswordResetEmail(payload.user, payload.raw);
  redirect(`/app/forgot-password?sent=1${previewQuery(mail.previewUrl)}`);
}

export async function resetPasswordAction(formData: FormData) {
  const raw = String(formData.get("token") || "");
  const password = String(formData.get("password") || "");
  const confirm = String(formData.get("confirm") || "");
  const back = `/app/reset-password?token=${encodeURIComponent(raw)}`;

  if (password.length < 6) redirect(`${back}&error=weak`);
  if (password !== confirm) redirect(`${back}&error=mismatch`);

  const result = await updateDb((db) => {
    pruneAuthTokens(db);
    const token = findValidAuthToken(db, raw, "reset");
    if (!token) return "invalid" as const;
    const user = db.users.find((u) => u.id === token.userId);
    if (!user) return "invalid" as const;

    user.passwordHash = hashPassword(password);
    user.sessionVersion = (user.sessionVersion ?? 0) + 1;
    // Following the reset link proves control of the inbox.
    user.emailVerifiedAt = user.emailVerifiedAt ?? new Date().toISOString();
    consumeAuthToken(db, token);

    notify(db, {
      userId: user.id,
      kind: "message",
      title: "Password changed",
      body: "Your password was reset. If this was not you, contact Edzoro on WhatsApp immediately.",
      href: "/app/login",
    });
    return "reset" as const;
  });

  if (result === "invalid") redirect("/app/reset-password?error=invalid");
  redirect("/app/login?reset=1");
}
