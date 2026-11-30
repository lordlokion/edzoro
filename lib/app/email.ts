import type { User } from "@/lib/app/types";

export type EmailProvider = "resend" | "postmark" | "none";

export type EmailResult = {
  delivered: boolean;
  provider: EmailProvider;
  /** Only set in preview mode (no provider configured) so the flow is testable. */
  previewUrl?: string;
  error?: string;
};

export function emailProvider(): EmailProvider {
  if (process.env.RESEND_API_KEY) return "resend";
  if (process.env.POSTMARK_SERVER_TOKEN) return "postmark";
  return "none";
}

export function emailConfigured() {
  return emailProvider() !== "none";
}

/** Canonical portal URL used inside emails. */
export function appBaseUrl() {
  const raw = process.env.EDZORO_APP_URL || "https://www.edzoro.com/app";
  return raw.replace(/\/+$/, "");
}

function fromAddress() {
  return process.env.EDZORO_EMAIL_FROM || "Edzoro <hello@edzoro.com>";
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function deliver(input: { to: string; subject: string; html: string; text: string }) {
  const provider = emailProvider();
  if (provider === "none") {
    return { delivered: false, provider, error: "email_not_configured" } as EmailResult;
  }

  try {
    if (provider === "resend") {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromAddress(),
          to: [input.to],
          subject: input.subject,
          html: input.html,
          text: input.text,
        }),
      });
      if (!res.ok) {
        return {
          delivered: false,
          provider,
          error: `resend_${res.status}: ${(await res.text()).slice(0, 300)}`,
        };
      }
      return { delivered: true, provider } as EmailResult;
    }

    const res = await fetch("https://api.postmarkapp.com/email", {
      method: "POST",
      headers: {
        "X-Postmark-Server-Token": process.env.POSTMARK_SERVER_TOKEN || "",
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        From: fromAddress(),
        To: input.to,
        Subject: input.subject,
        HtmlBody: input.html,
        TextBody: input.text,
        MessageStream: process.env.POSTMARK_MESSAGE_STREAM || "outbound",
      }),
    });
    if (!res.ok) {
      return {
        delivered: false,
        provider,
        error: `postmark_${res.status}: ${(await res.text()).slice(0, 300)}`,
      };
    }
    return { delivered: true, provider } as EmailResult;
  } catch (error) {
    return {
      delivered: false,
      provider,
      error: error instanceof Error ? error.message : "email_send_failed",
    };
  }
}

function shell(title: string, body: string, cta: { label: string; url: string }) {
  const safeUrl = escapeHtml(cta.url);
  return `<!doctype html>
<html>
  <body style="margin:0;background:#faf9f9;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#2d2d2d">
    <div style="max-width:520px;margin:32px auto;background:#fff;border:1px solid #ececec;border-radius:18px;overflow:hidden">
      <div style="background:#2d2d2d;padding:22px 28px;color:#fff">
        <span style="display:inline-block;width:30px;height:30px;line-height:30px;text-align:center;border-radius:9px;background:#f15a29;font-weight:900;font-size:18px">e</span>
        <span style="font-size:20px;font-weight:800;letter-spacing:-.02em;margin-left:8px;vertical-align:middle">EDZORO</span>
      </div>
      <div style="padding:28px">
        <h1 style="margin:0 0 10px;font-size:20px">${escapeHtml(title)}</h1>
        <div style="font-size:14px;line-height:1.6;color:#555">${body}</div>
        <a href="${safeUrl}" style="display:inline-block;margin-top:22px;background:#f15a29;color:#fff;text-decoration:none;font-weight:700;font-size:14px;padding:12px 18px;border-radius:12px">${escapeHtml(cta.label)}</a>
        <p style="margin:22px 0 0;font-size:12px;color:#999">If the button does not work, paste this link into your browser:<br><span style="color:#5b6cff;word-break:break-all">${safeUrl}</span></p>
        <p style="margin:18px 0 0;font-size:12px;color:#999">If you did not request this, you can ignore the email.</p>
      </div>
    </div>
  </body>
</html>`;
}

export async function sendVerificationEmail(user: User, rawToken: string): Promise<EmailResult> {
  const url = `${appBaseUrl()}/verify-email?token=${encodeURIComponent(rawToken)}`;
  const result = await deliver({
    to: user.email,
    subject: "Verify your Edzoro email address",
    html: shell(
      `Hi ${escapeHtml(user.name.split(" ")[0] || "there")}, confirm your email`,
      "Your Edzoro student account is created. Confirm this email address so the admin can approve your account and assign a mentor.",
      { label: "Verify my email", url },
    ),
    text: `Hi ${user.name},\n\nConfirm your Edzoro email address:\n${url}\n\nThe link expires in 24 hours.`,
  });
  return result.delivered ? result : { ...result, previewUrl: url };
}

export async function sendPasswordResetEmail(user: User, rawToken: string): Promise<EmailResult> {
  const url = `${appBaseUrl()}/reset-password?token=${encodeURIComponent(rawToken)}`;
  const result = await deliver({
    to: user.email,
    subject: "Reset your Edzoro password",
    html: shell(
      `Hi ${escapeHtml(user.name.split(" ")[0] || "there")}, reset your password`,
      "We received a request to reset your Edzoro password. This link works once and expires in 60 minutes.",
      { label: "Choose a new password", url },
    ),
    text: `Hi ${user.name},\n\nReset your Edzoro password:\n${url}\n\nThe link expires in 60 minutes.`,
  });
  return result.delivered ? result : { ...result, previewUrl: url };
}

/**
 * Preview links are only safe outside production, or when an operator opts in
 * on a trusted staging host. Without this guard, an unconfigured production
 * deployment would let anyone take over an account through the reset preview.
 */
export function emailPreviewEnabled() {
  if (emailConfigured()) return false;
  return process.env.NODE_ENV !== "production" || process.env.EDZORO_EMAIL_PREVIEW === "1";
}
