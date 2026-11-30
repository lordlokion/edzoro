import Link from "next/link";
import { AuthCard } from "@/components/app/AuthCard";
import { resetPasswordAction } from "@/app/app/actions-auth";

export const metadata = { title: "Choose a new password" };

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; error?: string }>;
}) {
  const { token, error } = await searchParams;

  return (
    <AuthCard
      title="Choose a new password"
      subtitle="Your reset link works once and expires after 60 minutes."
    >
      {error && (
        <div className="mb-4 rounded-xl border border-[#f15a29]/25 bg-[#fff5f2] px-3.5 py-2.5 text-sm text-[#c2410c]">
          {error === "weak"
            ? "Use a password of at least 6 characters."
            : error === "mismatch"
              ? "The two passwords do not match."
              : "This reset link is invalid or has expired."}
        </div>
      )}

      {token ? (
        <form action={resetPasswordAction} className="space-y-4">
          <input type="hidden" name="token" value={token} />
          <div>
            <label htmlFor="password" className="mb-1.5 block text-xs font-semibold text-[#555]">
              New password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              placeholder="6+ characters"
              className="w-full rounded-xl border border-[#e5e5e5] bg-white px-3.5 py-2.5 text-sm text-[#2d2d2d] outline-none transition-colors placeholder:text-[#bbb] focus:border-[#f15a29] focus:ring-2 focus:ring-[#f15a29]/15"
            />
          </div>
          <div>
            <label htmlFor="confirm" className="mb-1.5 block text-xs font-semibold text-[#555]">
              Confirm new password
            </label>
            <input
              id="confirm"
              name="confirm"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              placeholder="Repeat the password"
              className="w-full rounded-xl border border-[#e5e5e5] bg-white px-3.5 py-2.5 text-sm text-[#2d2d2d] outline-none transition-colors placeholder:text-[#bbb] focus:border-[#f15a29] focus:ring-2 focus:ring-[#f15a29]/15"
            />
          </div>
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#f15a29] px-4 py-3 text-sm font-bold text-white shadow-[0_4px_0_0_#d94e22] transition-all hover:translate-y-[2px] hover:shadow-[0_2px_0_0_#d94e22]"
          >
            Save new password
          </button>
          <p className="text-center text-[11px] text-[#999]">
            This signs out every other device using the old password.
          </p>
        </form>
      ) : (
        <div className="rounded-xl bg-[#faf9f9] p-4 text-sm text-[#777]">
          This link is missing a token.{" "}
          <Link href="/app/forgot-password" className="font-bold text-[#f15a29] hover:underline">
            Request a new reset link
          </Link>
          .
        </div>
      )}
    </AuthCard>
  );
}
