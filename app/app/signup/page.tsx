import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Check, GraduationCap, ShieldCheck } from "lucide-react";
import { signupAction } from "@/app/app/actions";
import { getSessionUser } from "@/lib/app/auth";
import { homeFor } from "@/lib/app/access";
import { emailConfigured } from "@/lib/app/email";

export const metadata = { title: "Create your student account" };

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; sent?: string; preview?: string }>;
}) {
  const user = await getSessionUser();
  if (user) redirect(homeFor(user.role));
  const { error, sent, preview } = await searchParams;
  const mailReady = emailConfigured();

  return (
    <div className="grid min-h-screen bg-[#faf9f9] lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-[#2d2d2d] p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute inset-0 bg-dotgrid opacity-20" />
        <div className="pointer-events-none absolute -right-24 top-10 h-72 w-72 animate-blob bg-[#f15a29]/25" />
        <div
          className="pointer-events-none absolute -left-20 bottom-0 h-64 w-64 animate-blob bg-[#5b6cff]/20"
          style={{ animationDelay: "-5s" }}
        />

        <div className="relative flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f15a29] text-xl font-black">
            e
          </span>
          <span className="text-2xl font-extrabold tracking-tight">EDZORO</span>
        </div>

        <div className="relative max-w-md">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-white/80 backdrop-blur">
            <GraduationCap className="h-3.5 w-3.5 text-[#ff8a5c]" /> New student
          </div>
          <h1 className="text-4xl font-bold leading-tight">
            Start with the right <span className="text-[#ff8a5c]">mentor.</span>
          </h1>
          <p className="mt-4 text-white/65">
            Create your account, then the Edzoro team assigns a mathematics mentor
            who will schedule your classes, papers and homework.
          </p>
          <ul className="mt-8 space-y-3">
            {[
              "A real mentor assigned to you by the admin",
              "Live classes with a meeting link for every session",
              "Teacher-made tests, instant MCQ marking and written feedback",
              "Edzoro Intelligence built from your actual performance",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-white/80">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#f15a29]/20">
                  <Check className="h-3 w-3 text-[#ff8a5c]" />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative flex items-center gap-2 text-xs text-white/40">
          <ShieldCheck className="h-4 w-4" /> Your account stays pending until the
          admin approves it.
        </div>
      </div>

      <div className="flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f15a29] text-lg font-black text-white">
              e
            </span>
            <span className="text-xl font-extrabold tracking-tight text-[#2d2d2d]">EDZORO</span>
          </div>

          <h2 className="text-2xl font-bold text-[#2d2d2d]">Create your account</h2>
          <p className="mt-1.5 text-sm text-[#777]">
            For Grade 1–10 students. Your mentor is assigned after approval.
          </p>

          {error && (
            <div className="mt-5 rounded-xl border border-[#f15a29]/25 bg-[#fff5f2] px-3.5 py-2.5 text-sm text-[#c2410c]">
              {error === "exists"
                ? "An account with that email already exists. Try signing in instead."
                : "Please fill every field and use a password of at least 6 characters."}
            </div>
          )}

          {sent ? (
            <div className="mt-5 space-y-3">
              <div className="rounded-xl border border-[#22c55e]/25 bg-[#f0fdf4] px-3.5 py-2.5 text-sm text-[#15803d]">
                {mailReady
                  ? "Account created. Check your inbox for the verification link, then an admin will approve your account and assign a mentor."
                  : "Account created. Email delivery is not configured yet, so an admin will verify your email and approve your account."}
              </div>
              {preview && (
                <div className="rounded-xl border border-[#fde68a] bg-[#fffbeb] p-3 text-xs text-[#92400e]">
                  Email delivery is not configured yet, so verify with this link:
                  <Link href={preview} className="mt-1 block break-all font-semibold text-[#5b6cff] underline">
                    {preview}
                  </Link>
                </div>
              )}
              <Link
                href="/app/login"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2d2d2d] px-4 py-3 text-sm font-bold text-white hover:bg-[#1f1f1f]"
              >
                Go to sign in
              </Link>
              <p className="text-center text-[11px] text-[#999]">
                {mailReady ? (
                  <>
                    Did not get the email?{" "}
                    <Link href="/app/resend-verification" className="font-bold text-[#f15a29] hover:underline">
                      Resend verification
                    </Link>
                  </>
                ) : (
                  <>
                    Need help?{" "}
                    <a href="https://wa.me/918427128631" className="font-bold text-[#f15a29] hover:underline">
                      Message Edzoro on WhatsApp
                    </a>
                  </>
                )}
              </p>
            </div>
          ) : (
          <form action={signupAction} className="mt-6 space-y-4">
            <div>
              <label htmlFor="name" className="mb-1.5 block text-xs font-semibold text-[#555]">
                Full name
              </label>
              <input
                id="name"
                name="name"
                required
                autoComplete="name"
                placeholder="e.g. Aarav Sharma"
                className="w-full rounded-xl border border-[#e5e5e5] bg-white px-3.5 py-2.5 text-sm text-[#2d2d2d] outline-none transition-colors placeholder:text-[#bbb] focus:border-[#f15a29] focus:ring-2 focus:ring-[#f15a29]/15"
              />
            </div>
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
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="grade" className="mb-1.5 block text-xs font-semibold text-[#555]">
                  Grade
                </label>
                <select
                  id="grade"
                  name="grade"
                  defaultValue="7"
                  className="w-full rounded-xl border border-[#e5e5e5] bg-white px-3.5 py-2.5 text-sm text-[#2d2d2d] outline-none focus:border-[#f15a29]"
                >
                  {Array.from({ length: 10 }, (_, i) => i + 1).map((g) => (
                    <option key={g} value={g}>
                      Grade {g}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="password" className="mb-1.5 block text-xs font-semibold text-[#555]">
                  Password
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
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#f15a29] px-4 py-3 text-sm font-bold text-white shadow-[0_4px_0_0_#d94e22] transition-all hover:translate-y-[2px] hover:shadow-[0_2px_0_0_#d94e22] active:translate-y-[4px] active:shadow-none"
            >
              Create account <ArrowRight className="h-4 w-4" />
            </button>
          </form>
          )}

          <p className="mt-6 text-center text-xs text-[#777]">
            Already have an account?{" "}
            <Link href="/app/login" className="font-bold text-[#f15a29] hover:underline">
              Sign in
            </Link>
          </p>
          <p className="mt-3 text-center text-[11px] text-[#aaa]">
            <Link href="/" className="font-semibold text-[#f15a29] hover:underline">
              Back to edzoro.com
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
