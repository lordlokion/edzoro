import Link from "next/link";
import type { ReactNode } from "react";

export function AuthCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#faf9f9] px-5 py-10">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-8 flex items-center justify-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f15a29] text-xl font-black text-white">
            e
          </span>
          <span className="text-2xl font-extrabold tracking-tight text-[#2d2d2d]">EDZORO</span>
        </Link>
        <div className="rounded-2xl border border-[#ececec] bg-white p-6 shadow-[0_20px_60px_-40px_rgba(0,0,0,0.35)] sm:p-8">
          <h1 className="text-xl font-bold text-[#2d2d2d]">{title}</h1>
          <p className="mt-1.5 text-sm text-[#777]">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </div>
        <p className="mt-6 text-center text-xs text-[#777]">
          <Link href="/app/login" className="font-bold text-[#f15a29] hover:underline">
            Back to sign in
          </Link>
          <span className="mx-2 text-[#ccc]">·</span>
          <Link href="/" className="font-semibold text-[#f15a29] hover:underline">
            edzoro.com
          </Link>
        </p>
      </div>
    </div>
  );
}
