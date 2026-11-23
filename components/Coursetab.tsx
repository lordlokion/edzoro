"use client";

import * as React from "react";
import { Check } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import Reveal from "@/components/Reveal";
import { WhatsAppBuyButton } from "@/components/WhatsApp";
import { Calculator, Pencil } from "@/components/Doodles";
import { useGrade } from "@/components/GradeContext";
import { GRADE_KEYS, getGradeGroup } from "@/components/courseData";

const planStyles = [
  {
    card: "bg-white border-[#f15a29]/15",
    check: "text-[#f15a29]",
    badge: "bg-[#f5f7ff] text-[#5b6cff]",
    emoji: "🌱",
    tag: "Start here",
  },
  {
    card: "bg-white border-2 border-[#f15a29] shadow-[0_18px_40px_-18px_rgba(241,90,41,0.4)]",
    check: "text-[#f15a29]",
    badge: "bg-[#fff5f2] text-[#f15a29]",
    emoji: "⚡",
    tag: "Most popular",
  },
  {
    card: "bg-white border-[#f15a29]/15",
    check: "text-[#f15a29]",
    badge: "bg-[#f5f7ff] text-[#5b6cff]",
    emoji: "🏆",
    tag: "Full mastery",
  },
];

export default function Component() {
  const { grade, setGrade, setTier } = useGrade();
  const group = getGradeGroup(grade);

  return (
    <section
      id="buy"
      className="relative mx-auto mt-8 max-w-6xl scroll-mt-24 overflow-hidden rounded-[2rem] bg-[#fff5f2] py-16"
    >
      <div className="pointer-events-none absolute inset-0 bg-dotgrid opacity-40 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
      <Calculator className="pointer-events-none absolute -right-2 top-8 h-16 w-16 opacity-15" />
      <Pencil className="pointer-events-none absolute -left-2 bottom-10 h-16 w-16 opacity-15" />

      <div className="relative mx-auto max-w-6xl px-4 md:px-6">
        <Reveal className="flex flex-col items-center space-y-4 text-center">
          <span className="inline-block rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-[#f15a29] shadow-sm">
            🧮 Online Mathematics Course · Grade UKG–10
          </span>
          <h2 className="text-3xl font-bold tracking-tight text-[#2d2d2d] sm:text-4xl md:text-5xl">
            Pick a plan. <span className="squiggle-underline text-[#f15a29]">Buy on WhatsApp</span>.
          </h2>
          <p className="mx-auto max-w-2xl text-[#666] md:text-lg">
            One subject — Mathematics — done brilliantly. Choose your child&apos;s
            grade, pick a plan, and enroll in one tap: your order opens directly
            in WhatsApp chat with our team. No forms, no waiting.
          </p>
        </Reveal>

        <div className="mt-10">
          <Reveal className="mb-8 flex justify-center">
            <div className="inline-flex flex-wrap justify-center gap-1 rounded-full border-2 border-[#f15a29] p-1">
              {GRADE_KEYS.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setGrade(tab)}
                  aria-pressed={grade === tab}
                  className={cn(
                    "rounded-full px-4 py-2 text-sm font-medium transition-colors",
                    grade === tab
                      ? "bg-[#f15a29] text-white"
                      : "text-[#f15a29] hover:bg-[#f15a29]/10",
                  )}
                >
                  {tab === "UKG-1" ? "Grade UKG–1" : `Grade ${tab}`}
                </button>
              ))}
            </div>
          </Reveal>

          <div key={group.key} className="grid gap-6 pt-4 md:grid-cols-3">
            {group.tiers.map((plan, index) => (
              <Reveal
                key={plan.key}
                delay={index * 110}
                direction="zoom"
                className={`card-lift relative flex flex-col overflow-hidden rounded-3xl border p-6 ${planStyles[index].card}`}
              >
                <div className="absolute right-4 top-4 rounded-full bg-[#f15a29] px-3 py-1 text-xs font-semibold text-white">
                  {planStyles[index].tag}
                </div>
                <div
                  className={`mb-3 inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${planStyles[index].badge}`}
                >
                  {planStyles[index].emoji} {plan.name}
                </div>
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <span className="text-sm text-gray-400 line-through">
                    ₹{plan.originalPrice.toLocaleString("en-IN")}
                  </span>
                  <span className="text-3xl font-extrabold text-[#2d2d2d]">
                    ₹{plan.price.toLocaleString("en-IN")}
                  </span>
                  <span className="rounded-full bg-[#f15a29]/10 px-2 py-0.5 text-xs font-bold text-[#f15a29]">
                    50% OFF 🪔
                  </span>
                </div>
                <div className="mt-1 flex items-center space-x-2 text-sm text-[#666]">
                  <span className="font-semibold">{plan.sessions} sessions</span>
                  <span>|</span>
                  <span className="font-semibold">{plan.months} months</span>
                </div>
                <p className="mt-3 text-sm text-[#666]">{plan.promise}</p>

                <div className="mt-5 space-y-2">
                  <h4 className="text-sm font-bold uppercase tracking-wide text-[#2d2d2d]">
                    Your child learns
                  </h4>
                  <ul className="space-y-2">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start space-x-2">
                        <Check className={`mt-0.5 h-4 w-4 shrink-0 ${planStyles[index].check}`} />
                        <span className="text-sm text-[#444]">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 flex flex-col gap-2 border-t border-dashed border-[#f15a29]/25 pt-4">
                  <WhatsAppBuyButton
                    message={`Hi Edzoro! 👋 I want to buy the *${plan.name}* online math course (${plan.sessions} sessions, ${plan.months} months, ₹${plan.price.toLocaleString("en-IN")} — 50% OFF) for ${group.label}. Please share the next steps.`}
                    className="w-full"
                  />
                  <Link
                    href="#syllabus"
                    onClick={() => setTier(plan.key)}
                    className="block w-full rounded-full border-2 border-[#2d2d2d]/10 py-2.5 text-center text-sm font-semibold text-[#2d2d2d] transition-colors hover:border-[#f15a29] hover:text-[#f15a29]"
                  >
                    View this syllabus
                  </Link>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={150} className="mt-8 text-center text-sm text-[#666]">
            🔒 Enrollment is confirmed personally by our team on WhatsApp — you can
            ask anything before you pay. EMI options available.{" "}
            <a
              href="#book-demo"
              className="font-semibold text-[#f15a29] underline-offset-4 hover:underline"
            >
              Prefer to try a free demo first?
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
