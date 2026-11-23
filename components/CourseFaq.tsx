"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import Reveal from "@/components/Reveal";
import { Sparkle } from "@/components/Doodles";

const faqs = [
  {
    q: "How do the live classes work?",
    a: "Every class is live with a real teacher — never a recorded video. Students join from a laptop, tablet or phone, solve problems on screen with the teacher, and get instant feedback. You can choose 1-on-1 classes or small groups of 4–6 students.",
  },
  {
    q: "Which boards and grades do you cover?",
    a: "We teach Mathematics only, for Grade UKG to Grade 10. The syllabus is mapped to CBSE, ICSE and state boards, and we adapt the pace to your child's school and current level.",
  },
  {
    q: "What happens if my child misses a class?",
    a: "You get the class recording plus a make-up doubt session. Nothing is lost — and our weekly practice set keeps the chapter fresh until your child is back on track.",
  },
  {
    q: "How do I pay and enroll?",
    a: "Tap any “Buy on WhatsApp” button — your order opens in a chat with our team with the plan already filled in. We confirm the batch, share the payment link (UPI, card or EMI) and set up your child's dashboard the same day.",
  },
  {
    q: "Can we switch plans later?",
    a: "Yes. You can upgrade from Apprentice to Warrior or Master at any time — you only pay the difference, and the sessions your child has already completed carry over.",
  },
  {
    q: "Is there a free demo before I pay?",
    a: "Yes — a full 30-minute live demo class with no payment and no obligation. Your child solves real problems with the teacher, and you get an honest assessment of where they stand.",
  },
];

export default function CourseFaq() {
  const [open, setOpen] = React.useState<number | null>(0);

  return (
    <section className="relative mx-auto mt-8 max-w-4xl px-4 py-14">
      <Reveal className="mb-8 text-center">
        <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#f5f7ff] px-4 py-1.5 text-sm font-semibold text-[#f15a29] shadow-sm">
          <Sparkle className="h-4 w-4" /> Questions parents ask
        </span>
        <h2 className="text-3xl font-bold text-[#2d2d2d] md:text-4xl">
          Everything you might be <span className="text-[#f15a29]">wondering</span>
        </h2>
      </Reveal>

      <div className="space-y-3">
        {faqs.map((item, i) => {
          const isOpen = open === i;
          return (
            <Reveal
              key={item.q}
              delay={i * 50}
              className={cn(
                "overflow-hidden rounded-2xl border bg-white transition-all",
                isOpen
                  ? "border-[#f15a29]/40 shadow-[0_16px_32px_-24px_rgba(241,90,41,0.5)]"
                  : "border-[#2d2d2d]/10 hover:border-[#f15a29]/30",
              )}
            >
              <button
                onClick={() => setOpen(isOpen ? null : i)}
                aria-expanded={isOpen}
                className="flex w-full items-center gap-3 p-5 text-left"
              >
                <span className="flex-1 font-bold text-[#2d2d2d]">{item.q}</span>
                <ChevronDown
                  className={cn(
                    "h-4 w-4 shrink-0 text-[#999] transition-transform duration-300",
                    isOpen && "rotate-180",
                  )}
                />
              </button>
              <div
                className={cn(
                  "grid transition-all duration-300",
                  isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                )}
              >
                <div className="overflow-hidden">
                  <p className="px-5 pb-5 text-sm leading-relaxed text-[#666]">{item.a}</p>
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
