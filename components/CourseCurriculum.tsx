"use client";

import * as React from "react";
import { Check, ChevronDown } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import Reveal from "@/components/Reveal";
import { WhatsAppBuyButton } from "@/components/WhatsApp";
import { useGrade } from "@/components/GradeContext";
import { GRADE_KEYS, getGradeGroup } from "@/components/courseData";
import { Notebook, Ruler, Sparkle } from "@/components/Doodles";

const included = [
  "Live interactive classes",
  "Weekly practice & quizzes",
  "Parent progress reports",
  "1-on-1 doubt sessions",
];

export default function CourseCurriculum() {
  const { grade, setGrade, tier, setTier } = useGrade();
  const group = getGradeGroup(grade);
  const tierIndex = Math.max(
    0,
    group.tiers.findIndex((t) => t.key === tier),
  );
  const activeTier = group.tiers[tierIndex];
  const previousTier = tierIndex > 0 ? group.tiers[tierIndex - 1] : null;
  const totalModules = group.tiers
    .slice(0, tierIndex + 1)
    .reduce((sum, t) => sum + t.modules.length, 0);

  const [openModule, setOpenModule] = React.useState(0);
  React.useEffect(() => setOpenModule(0), [grade, tier]);

  return (
    <section
      id="syllabus"
      className="relative mx-auto mt-8 max-w-6xl scroll-mt-24 overflow-hidden rounded-[2rem] bg-white/60 py-16"
    >
      <div className="pointer-events-none absolute inset-0 bg-dotgrid opacity-40 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
      <Notebook className="pointer-events-none absolute -right-3 top-10 h-16 w-16 opacity-10" />
      <Ruler className="pointer-events-none absolute -left-3 bottom-16 h-16 w-16 opacity-10" />

      <div className="relative mx-auto max-w-6xl px-4 md:px-6">
        {/* Heading */}
        <Reveal className="flex flex-col items-center space-y-4 text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#fff5f2] px-4 py-1.5 text-sm font-semibold text-[#f15a29] shadow-sm">
            <Sparkle className="h-4 w-4" /> Full syllabus, grade by grade
          </span>
          <h2 className="text-3xl font-bold tracking-tight text-[#2d2d2d] sm:text-4xl md:text-5xl">
            What your child will <span className="squiggle-underline text-[#f15a29]">actually learn</span>
          </h2>
          <p className="mx-auto max-w-2xl text-[#666] md:text-lg">
            Every module is built around live teaching plus a practice session —
            so nothing is watched and forgotten. Pick a grade to see the exact
            chapters.
          </p>
        </Reveal>

        {/* Grade tabs */}
        <Reveal className="mt-9 flex justify-center">
          <div className="inline-flex flex-wrap justify-center gap-1 rounded-full border-2 border-[#f15a29] p-1">
            {GRADE_KEYS.map((key) => (
              <button
                key={key}
                onClick={() => setGrade(key)}
                aria-pressed={grade === key}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-medium transition-colors",
                  grade === key
                    ? "bg-[#f15a29] text-white"
                    : "text-[#f15a29] hover:bg-[#f15a29]/10",
                )}
              >
                {key === "UKG-1" ? "UKG–1" : `Grade ${key}`}
              </button>
            ))}
          </div>
        </Reveal>

        <Reveal key={`${group.key}-blurb`} className="mt-5 text-center">
          <p className="mx-auto max-w-2xl text-sm text-[#777] md:text-base">{group.blurb}</p>
        </Reveal>

        {/* Tier selector */}
        <div key={group.key} className="mt-8 grid gap-3 sm:grid-cols-3">
          {group.tiers.map((t, i) => {
            const active = t.key === tier;
            return (
              <Reveal
                key={t.key}
                delay={i * 80}
                className={cn(
                  "relative rounded-2xl border-2 p-4 text-left transition-all",
                  active
                    ? "border-[#f15a29] bg-[#fff5f2] shadow-[0_14px_30px_-18px_rgba(241,90,41,0.55)]"
                    : "border-[#2d2d2d]/10 bg-white hover:border-[#f15a29]/40",
                )}
              >
                <button
                  onClick={() => setTier(t.key)}
                  aria-pressed={active}
                  className="block w-full text-left"
                >
                  <span
                    className={cn(
                      "inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide",
                      active ? "bg-[#f15a29] text-white" : "bg-[#f5f7ff] text-[#5b6cff]",
                    )}
                  >
                    {i === 0 ? "Start here" : i === 1 ? "Most chosen" : "Full mastery"}
                  </span>
                  <span className="mt-2 block text-lg font-bold text-[#2d2d2d]">{t.name}</span>
                  <span className="mt-0.5 block text-sm text-[#666]">
                    {t.sessions} sessions · {t.months} months · {t.modules.length} modules
                  </span>
                  <span className="mt-2 flex flex-wrap items-baseline gap-x-2">
                    <span className="text-xl font-extrabold text-[#2d2d2d]">
                      ₹{t.price.toLocaleString("en-IN")}
                    </span>
                    <span className="text-xs text-gray-400 line-through">
                      ₹{t.originalPrice.toLocaleString("en-IN")}
                    </span>
                  </span>
                </button>
              </Reveal>
            );
          })}
        </div>

        {/* Inheritance note */}
        <div key={`${group.key}-${activeTier.key}`} className="mt-6 text-center text-sm text-[#666]">
          {previousTier ? (
            <>
              <span className="font-semibold text-[#2d2d2d]">
                Everything in {previousTier.name}
              </span>{" "}
              + {activeTier.modules.length} new modules · {totalModules} modules in total
            </>
          ) : (
            <>
              <span className="font-semibold text-[#2d2d2d]">{activeTier.modules.length} modules</span>{" "}
              to build the foundation — then upgrade any time
            </>
          )}
        </div>

        {/* Modules */}
        <div className="mt-6 grid items-start gap-3 md:grid-cols-2">
          {activeTier.modules.map((m, i) => {
            const open = openModule === i;
            return (
              <Reveal
                key={`${group.key}-${activeTier.key}-${m.title}`}
                delay={i * 60}
                className={cn(
                  "overflow-hidden rounded-2xl border bg-white transition-all",
                  open
                    ? "border-[#f15a29]/40 shadow-[0_16px_32px_-22px_rgba(241,90,41,0.5)]"
                    : "border-[#2d2d2d]/10 hover:border-[#f15a29]/30",
                )}
              >
                <button
                  onClick={() => setOpenModule(open ? -1 : i)}
                  aria-expanded={open}
                  className="flex w-full items-center gap-3 p-4 text-left"
                >
                  <span
                    className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold",
                      open ? "bg-[#f15a29] text-white" : "bg-[#fff5f2] text-[#f15a29]",
                    )}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[11px] font-semibold uppercase tracking-wide text-[#999]">
                      Module {totalModules - activeTier.modules.length + i + 1}
                    </span>
                    <span className="block truncate font-bold text-[#2d2d2d]">{m.title}</span>
                  </span>
                  <span className="hidden shrink-0 rounded-full bg-[#f5f7ff] px-2 py-0.5 text-[11px] font-semibold text-[#5b6cff] sm:inline">
                    {m.topics.length} topics
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 shrink-0 text-[#999] transition-transform duration-300",
                      open && "rotate-180",
                    )}
                  />
                </button>
                <div
                  className={cn(
                    "grid transition-all duration-300",
                    open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                  )}
                >
                  <div className="overflow-hidden">
                    <ul className="flex flex-wrap gap-2 px-4 pb-4">
                      {m.topics.map((topic) => (
                        <li
                          key={topic}
                          className="flex items-center gap-1.5 rounded-full bg-[#f7f7f8] px-3 py-1.5 text-xs text-[#444]"
                        >
                          <Check className="h-3 w-3 text-[#f15a29]" />
                          {topic}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>

        {/* Included in every plan */}
        <Reveal delay={80} className="mt-8 grid gap-3 rounded-2xl border border-[#2d2d2d]/10 bg-white p-5 sm:grid-cols-2 lg:grid-cols-4">
          {included.map((item) => (
            <div key={item} className="flex items-center gap-2 text-sm text-[#444]">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#f15a29]/10">
                <Check className="h-3 w-3 text-[#f15a29]" />
              </span>
              {item}
            </div>
          ))}
        </Reveal>

        {/* CTA */}
        <Reveal
          delay={120}
          className="relative mt-8 overflow-hidden rounded-3xl border border-[#f15a29]/20 bg-gradient-to-br from-[#fff5f2] to-[#f5f7ff] p-6 md:p-8"
        >
          <div className="flex flex-col items-center justify-between gap-6 text-center md:flex-row md:text-left">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide text-[#f15a29]">
                Your selection
              </div>
              <h3 className="mt-1 text-xl font-bold text-[#2d2d2d] md:text-2xl">
                {group.label} · {activeTier.name}
              </h3>
              <p className="mt-1 text-sm text-[#666]">
                {activeTier.sessions} live sessions · {activeTier.months} months ·{" "}
                {totalModules} modules · {activeTier.promise}
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-center gap-2 md:justify-start">
                <span className="text-2xl font-extrabold text-[#2d2d2d]">
                  ₹{activeTier.price.toLocaleString("en-IN")}
                </span>
                <span className="text-sm text-gray-400 line-through">
                  ₹{activeTier.originalPrice.toLocaleString("en-IN")}
                </span>
                <span className="rounded-full bg-[#f15a29]/10 px-2 py-0.5 text-xs font-bold text-[#f15a29]">
                  50% OFF 🪔
                </span>
              </div>
            </div>
            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row md:flex-col lg:flex-row">
              <WhatsAppBuyButton
                size="lg"
                className="whitespace-nowrap"
                message={`Hi Edzoro! 👋 I want to enroll for ${group.label} in the *${activeTier.name}* plan (${activeTier.sessions} sessions, ${activeTier.months} months, ₹${activeTier.price.toLocaleString("en-IN")} — 50% OFF). Please share the next steps.`}
              />
              <Link
                href="#book-demo"
                className="inline-flex items-center justify-center whitespace-nowrap rounded-full border-2 border-[#2d2d2d]/15 bg-white/80 px-6 py-3 text-base font-bold text-[#2d2d2d] transition-colors hover:border-[#f15a29] hover:text-[#f15a29]"
              >
                Try a Free Demo
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
