import Link from "next/link";
import { AuthCard } from "@/components/app/AuthCard";
import { verifyEmailAction } from "@/app/app/actions-auth";

export const metadata = { title: "Verify your email" };

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; error?: string }>;
}) {
  const { token, error } = await searchParams;

  return (
    <AuthCard
      title="Verify your email"
      subtitle="Confirm this address so your Edzoro account can be approved."
    >
      {error === "invalid" && (
        <div className="mb-4 rounded-xl border border-[#f15a29]/25 bg-[#fff5f2] px-3.5 py-2.5 text-sm text-[#c2410c]">
          This verification link is invalid or has expired. Request a new one below.
        </div>
      )}

      {token ? (
        <>
          <form action={verifyEmailAction}>
            <input type="hidden" name="token" value={token} />
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#f15a29] px-4 py-3 text-sm font-bold text-white shadow-[0_4px_0_0_#d94e22] transition-all hover:translate-y-[2px] hover:shadow-[0_2px_0_0_#d94e22]"
            >
              Verify my email
            </button>
          </form>
          <p className="mt-4 text-center text-xs text-[#999]">
            After verifying, an admin still needs to approve your account and assign a mentor.
          </p>
        </>
      ) : (
        <div className="rounded-xl bg-[#faf9f9] p-4 text-sm text-[#777]">
          Open the verification link from your email, or{" "}
          <Link href="/app/resend-verification" className="font-bold text-[#f15a29] hover:underline">
            request a new link
          </Link>
          .
        </div>
      )}
    </AuthCard>
  );
}
