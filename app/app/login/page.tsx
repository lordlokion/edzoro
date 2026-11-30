import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { loginAction } from "@/app/app/actions";
import { getSessionUser } from "@/lib/app/auth";
import { homeFor } from "@/lib/app/access";
import { emailConfigured } from "@/lib/app/email";
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{
    error?: string;
    signup?: string;
    verified?: string;
    reset?: string;
  }>;
}) {
  const user = await getSessionUser();
  if (user) redirect(homeFor(user.role));
  const { error, signup, verified, reset } = await searchParams;
  const mailReady = emailConfigured();

  return (
    <div className="grid min-h-screen bg-[#faf9f9] lg:grid-cols-2">
      {/* Brand panel */}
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
            <Sparkles className="h-3.5 w-3.5 text-[#ff8a5c]" /> Student &amp; mentor portal
          </div>
          <h1 className="text-4xl font-bold leading-tight">
            Your math journey,{" "}
            <span className="text-[#ff8a5c]">all in one place.</span>
          </h1>
          <p className="mt-4 text-white/65">
            Live classes, recordings, homework, progress reports and your own
            learning intelligence — built for Grade 1–10 mathematicians.
          </p>
          <ul className="mt-8 space-y-3">
            {[
              "Join live classes and rewatch every session",
              "Submit homework and see teacher corrections",
              "Track mastery chapter by chapter",
              "Get a weekly plan from Edzoro Intelligence",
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

        <div className="relative flex items-end justify-between gap-4">
          <div className="text-xs text-white/40">
            50,000+ teaching hours · 800+ happy families
          </div>
          <div className="flex gap-2">
            {[
              { k: "4.9★", v: "mentor rating" },
              { k: "92%", v: "attendance" },
              { k: "9", v: "chapters tracked" },
            ].map((s) => (
              <div
                key={s.v}
                className="rounded-xl border border-white/10 bg-white/5 px-2.5 py-1.5 text-center backdrop-blur"
              >
                <div className="text-sm font-bold text-white">{s.k}</div>
                <div className="text-[9px] uppercase tracking-wide text-white/40">{s.v}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f15a29] text-lg font-black text-white">
              e
            </span>
            <span className="text-xl font-extrabold tracking-tight text-[#2d2d2d]">EDZORO</span>
          </div>

          <h2 className="text-2xl font-bold text-[#2d2d2d]">Welcome back</h2>
          <p className="mt-1.5 text-sm text-[#777]">
            Sign in to your Edzoro learning portal.
          </p>

          {signup && (
            <div className="mt-5 rounded-xl border border-[#22c55e]/25 bg-[#f0fdf4] px-3.5 py-2.5 text-sm text-[#15803d]">
              Account created. Verify your email, then an admin will approve it and
              assign your mentor.
            </div>
          )}

          {verified && (
            <div className="mt-5 rounded-xl border border-[#22c55e]/25 bg-[#f0fdf4] px-3.5 py-2.5 text-sm text-[#15803d]">
              Email verified. If an admin has approved your account, sign in below.
            </div>
          )}

          {reset && (
            <div className="mt-5 rounded-xl border border-[#22c55e]/25 bg-[#f0fdf4] px-3.5 py-2.5 text-sm text-[#15803d]">
              Password updated. Sign in with your new password.
            </div>
          )}

          {error && (
            <div className="mt-5 rounded-xl border border-[#f15a29]/25 bg-[#fff5f2] px-3.5 py-2.5 text-sm text-[#c2410c]">
              {error === "pending"
                ? "Your account is waiting for admin approval. You will be able to sign in once a mentor is assigned."
                : error === "rejected"
                  ? "This account was not approved. Contact Edzoro on WhatsApp if you think that is a mistake."
                  : error === "unverified"
                    ? "Please verify your email first. Open the link we emailed you, or ask an admin to verify it below."
                    : "That email and password don't match. Try again or use a demo login below."}
              {error === "unverified" && (
                mailReady ? (
                  <Link
                    href="/app/resend-verification"
                    className="mt-2 block font-bold text-[#f15a29] underline"
                  >
                    Resend verification email
                  </Link>
                ) : (
                  <a
                    href="https://wa.me/918427128631"
                    className="mt-2 block font-bold text-[#f15a29] underline"
                  >
                    Message Edzoro on WhatsApp to verify your email
                  </a>
                )
              )}
            </div>
          )}

          <form action={loginAction} className="mt-6 space-y-4">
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
                placeholder="you@student.edzoro.com"
                className="w-full rounded-xl border border-[#e5e5e5] bg-white px-3.5 py-2.5 text-sm text-[#2d2d2d] outline-none transition-colors placeholder:text-[#bbb] focus:border-[#f15a29] focus:ring-2 focus:ring-[#f15a29]/15"
              />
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
                autoComplete="current-password"
                placeholder="••••••••"
                className="w-full rounded-xl border border-[#e5e5e5] bg-white px-3.5 py-2.5 text-sm text-[#2d2d2d] outline-none transition-colors placeholder:text-[#bbb] focus:border-[#f15a29] focus:ring-2 focus:ring-[#f15a29]/15"
              />
            </div>
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#f15a29] px-4 py-3 text-sm font-bold text-white shadow-[0_4px_0_0_#d94e22] transition-all hover:translate-y-[2px] hover:shadow-[0_2px_0_0_#d94e22] active:translate-y-[4px] active:shadow-none"
            >
              Sign in <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-3 flex items-center justify-between text-[11px]">
            <Link href="/app/forgot-password" className="font-semibold text-[#777] hover:text-[#f15a29]">
              Forgot password?
            </Link>
            <Link href="/app/resend-verification" className="font-semibold text-[#777] hover:text-[#f15a29]">
              Verify email
            </Link>
          </div>

          <div className="my-6 flex items-center gap-3 text-[11px] font-medium uppercase tracking-wide text-[#bbb]">
            <span className="h-px flex-1 bg-[#ececec]" />
            Demo access
            <span className="h-px flex-1 bg-[#ececec]" />
          </div>

          <div className="space-y-2.5">
            <form action={loginAction}>
              <input type="hidden" name="email" value="aarav@student.edzoro.com" />
              <input type="hidden" name="password" value="edzoro123" />
              <button
                type="submit"
                className="flex w-full items-center justify-between rounded-xl border border-[#ececec] bg-white px-4 py-3 text-left transition-colors hover:border-[#f15a29]/40"
              >
                <span>
                  <span className="block text-sm font-semibold text-[#2d2d2d]">Student demo</span>
                  <span className="block text-[11px] text-[#999]">Aarav · Grade 7</span>
                </span>
                <ArrowRight className="h-4 w-4 text-[#f15a29]" />
              </button>
            </form>
            <form action={loginAction}>
              <input type="hidden" name="email" value="priya@edzoro.com" />
              <input type="hidden" name="password" value="edzoro123" />
              <button
                type="submit"
                className="flex w-full items-center justify-between rounded-xl border border-[#ececec] bg-white px-4 py-3 text-left transition-colors hover:border-[#f15a29]/40"
              >
                <span>
                  <span className="block text-sm font-semibold text-[#2d2d2d]">Mentor demo</span>
                  <span className="block text-[11px] text-[#999]">Priya · Math mentor</span>
                </span>
                <ArrowRight className="h-4 w-4 text-[#f15a29]" />
              </button>
            </form>
            <form action={loginAction}>
              <input type="hidden" name="email" value="admin@edzoro.com" />
              <input type="hidden" name="password" value="edzoro123" />
              <button
                type="submit"
                className="flex w-full items-center justify-between rounded-xl border border-[#ececec] bg-white px-4 py-3 text-left transition-colors hover:border-[#f15a29]/40"
              >
                <span>
                  <span className="block text-sm font-semibold text-[#2d2d2d]">Admin demo</span>
                  <span className="block text-[11px] text-[#999]">Approve students · assign mentors</span>
                </span>
                <ArrowRight className="h-4 w-4 text-[#f15a29]" />
              </button>
            </form>
          </div>

          <p className="mt-6 text-center text-xs text-[#777]">
            New student?{" "}
            <Link href="/app/signup" className="font-bold text-[#f15a29] hover:underline">
              Create your account
            </Link>
          </p>

          <p className="mt-3 text-center text-[11px] text-[#aaa]">
            Need help?{" "}
            <Link href="/" className="font-semibold text-[#f15a29] hover:underline">
              Back to edzoro.com
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
