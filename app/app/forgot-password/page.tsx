import Link from "next/link";
import { AuthCard } from "@/components/app/AuthCard";
import { forgotPasswordAction } from "@/app/app/actions-auth";
import { emailConfigured } from "@/lib/app/email";

export const metadata = { title: "Forgot password" };

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string; preview?: string }>;
}) {
  const { sent, preview } = await searchParams;
  const mailReady = emailConfigured();

  return (
    <AuthCard
      title="Forgot your password?"
      subtitle="Enter your account email and we will send a single-use reset link."
    >
      {sent ? (
        <div className="space-y-3">
          <div className="rounded-xl border border-[#22c55e]/25 bg-[#f0fdf4] px-3.5 py-2.5 text-sm text-[#15803d]">
            {mailReady
              ? "If that email belongs to an Edzoro account, a reset link is on its way. It expires in 60 minutes."
              : "Password reset email is not configured yet. Message Edzoro on WhatsApp and an admin will reset your password."}
          </div>
          {preview && (
            <div className="rounded-xl border border-[#fde68a] bg-[#fffbeb] p-3 text-xs text-[#92400e]">
              Email delivery is not configured yet, so here is the reset link:
              <Link href={preview} className="mt-1 block break-all font-semibold text-[#5b6cff] underline">
                {preview}
              </Link>
            </div>
          )}
        </div>
      ) : (
        <form action={forgotPasswordAction} className="space-y-4">
          <div>
            <label htmlFor="email" className="mb-1.5 block text-xs font-semibold text-[#555]">
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              className="w-full rounded-xl border border-[#e5e5e5] bg-white px-3.5 py-2.5 text-sm text-[#2d2d2d] outline-none transition-colors placeholder:text-[#bbb] focus:border-[#f15a29] focus:ring-2 focus:ring-[#f15a29]/15"
            />
          </div>
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#f15a29] px-4 py-3 text-sm font-bold text-white shadow-[0_4px_0_0_#d94e22] transition-all hover:translate-y-[2px] hover:shadow-[0_2px_0_0_#d94e22]"
          >
            Send reset link
          </button>
        </form>
      )}
    </AuthCard>
  );
}
