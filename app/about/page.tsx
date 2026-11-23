import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import { WhatsAppFloatingButton, WhatsAppBuyButton } from "@/components/WhatsApp";
import {
  OpenBook,
  Pencil,
  Diary,
  Ruler,
  Calculator,
  Compass,
  IdeaBulb,
  Notebook,
  Sparkle,
  PiDoodle,
  BookStack,
} from "@/components/Doodles";

export const metadata: Metadata = {
  title: "About Edzoro — Our Story, Vision & Mission",
  description:
    "Edzoro is on a mission to make math fun, engaging and fear-free for students in grades 1–10 across India. Learn about our vision, our story, and the teachers behind 50,000+ teaching hours.",
  alternates: { canonical: "https://www.edzoro.com/about" },
};

const milestones = [
  {
    year: "2022",
    title: "One lesson at a time",
    text: "Edzoro begins with a simple belief: every child can love math when it's taught with patience. The first small-group online classes start.",
  },
  {
    year: "2023",
    title: "A curriculum, grade by grade",
    text: "We build a structured math curriculum for UKG–10, aligned with CBSE, ICSE and state boards — no more one-size-fits-all lessons.",
  },
  {
    year: "2024",
    title: "50,000+ teaching hours",
    text: "Students from 10+ countries join live classes. The ninja mindset — practice, patience, mastery — becomes our identity.",
  },
  {
    year: "2025",
    title: "The Edzoro AI ecosystem",
    text: "Weekly quizzes, unlimited practice, and detailed report cards give every parent a clear view of their child's progress.",
  },
  {
    year: "2026",
    title: "800+ happy families",
    text: "A 100+ strong team of trainers and 4.5/5 parent ratings. Still one subject, still done brilliantly: Mathematics.",
  },
];

const approach = [
  {
    title: "Fun & Interactive Teaching",
    text: "Live sessions with games, puzzles and friendly competition that keep students hooked — not lectured.",
    Doodle: IdeaBulb,
  },
  {
    title: "Story-Narrative Curriculum",
    text: "Concepts arrive as stories and real-life problems, so children remember the 'why', not just the 'how'.",
    Doodle: OpenBook,
  },
  {
    title: "Personalised Attention",
    text: "Small groups and 1-on-1 doubt sessions mean every child gets the explanation they actually need.",
    Doodle: Compass,
  },
  {
    title: "Strong Foundations",
    text: "We fix basics before racing ahead — the surest cure for math anxiety and the fastest route to confidence.",
    Doodle: BookStack,
  },
];

const stats = [
  { value: "50,000+", label: "Teaching hours" },
  { value: "100+", label: "Expert trainers" },
  { value: "10+", label: "Countries" },
  { value: "800+", label: "Parent reviews" },
];

export default function About() {
  return (
    <div className="min-h-screen bg-[#faf9f9]">
      <Navbar />
      <main>
        {/* ===== Hero ===== */}
        <section className="relative mx-auto max-w-6xl px-2">
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-b from-[#f5f7ff] to-[#e4e9ff] px-6 py-16 md:px-12 md:py-20">
            <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 animate-blob bg-[#f15a29]/10" />
            <div
              className="pointer-events-none absolute -bottom-32 -right-20 h-80 w-80 animate-blob bg-indigo-300/20"
              style={{ animationDelay: "-6s" }}
            />
            <div className="pointer-events-none absolute inset-0 bg-dotgrid opacity-60 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />

            <div className="pointer-events-none absolute inset-0 hidden md:block" aria-hidden>
              <div className="absolute left-[6%] top-[16%] w-16 animate-float lg:w-20" style={{ ["--ez-rot" as string]: "-10deg" }}>
                <OpenBook />
              </div>
              <div className="absolute right-[7%] top-[12%] w-14 animate-float-slow lg:w-16" style={{ ["--ez-rot" as string]: "8deg", animationDelay: "-2s" }}>
                <Pencil />
              </div>
              <div className="absolute left-[9%] bottom-[14%] w-14 animate-float lg:w-16" style={{ animationDelay: "-3.2s" }}>
                <Diary />
              </div>
              <div className="absolute right-[10%] bottom-[16%] w-14 animate-float-slow lg:w-16" style={{ ["--ez-rot" as string]: "-6deg", animationDelay: "-1.4s" }}>
                <Calculator />
              </div>
              <div className="absolute left-[22%] top-[6%] w-12 animate-bob lg:w-14">
                <Ruler />
              </div>
              <Sparkle className="absolute right-[20%] top-[8%] h-6 w-6 animate-wiggle" />
              <Sparkle className="absolute left-[20%] top-[42%] h-4 w-4 animate-wiggle" style={{ animationDelay: "-1.2s" }} />
              <div className="absolute right-[30%] bottom-[6%] w-8 animate-bob opacity-70">
                <PiDoodle />
              </div>
              <div className="absolute left-[30%] bottom-[4%] hidden w-12 animate-float-slow xl:block">
                <Notebook />
              </div>
            </div>

            <div className="relative mx-auto max-w-3xl text-center">
              <Reveal>
                <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#f15a29]/25 bg-white/80 px-4 py-1.5 text-sm font-semibold text-[#f15a29] shadow-sm backdrop-blur-sm">
                  <Sparkle className="h-4 w-4" />
                  About Edzoro
                </span>
              </Reveal>
              <Reveal delay={120}>
                <h1 className="mb-6 text-4xl font-bold text-[#2d2d2d] md:text-6xl">
                  The Edzoro{" "}
                  <span className="relative whitespace-nowrap">
                    <span className="text-[#f15a29]">Journey</span>
                    <svg className="absolute -bottom-3 left-0 w-full" viewBox="0 0 300 14" fill="none" preserveAspectRatio="none" aria-hidden>
                      <path className="animate-draw" d="M4 9 C 60 3, 120 12, 170 7 S 260 4, 296 8" stroke="#f15a29" strokeWidth="5" strokeLinecap="round" />
                    </svg>
                  </span>
                </h1>
              </Reveal>
              <Reveal delay={240}>
                <p className="mx-auto mb-10 max-w-xl text-lg text-[#666] md:text-xl">
                  Where math becomes fun, engaging, and fear-free — one lesson at
                  a time.
                </p>
              </Reveal>
              <Reveal delay={360}>
                <div className="flex flex-wrap items-center justify-center gap-4">
                  <Link
                    href="/#book-demo"
                    className="inline-flex items-center gap-2 rounded-full bg-[#f15a29] px-8 py-3.5 text-lg font-bold text-white shadow-[0_6px_0_0_#d94e22] transition-all duration-200 hover:shadow-[0_3px_0_0_#d94e22] hover:translate-y-[3px] active:shadow-none active:translate-y-[6px]"
                  >
                    Book a Free Demo
                  </Link>
                  <Link
                    href="/Courses"
                    className="inline-flex items-center gap-2 rounded-full border-2 border-[#2d2d2d]/15 bg-white/80 px-8 py-3.5 text-lg font-bold text-[#2d2d2d] backdrop-blur-sm transition-colors hover:border-[#f15a29] hover:text-[#f15a29]"
                  >
                    Explore Courses
                  </Link>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ===== Vision & Mission ===== */}
        <section className="mx-auto mt-10 max-w-6xl px-4">
          <div className="grid gap-6 md:grid-cols-2">
            <Reveal direction="left" className="card-lift relative overflow-hidden rounded-3xl bg-white p-8 shadow-sm">
              <IdeaBulb className="pointer-events-none absolute -right-3 -top-3 h-24 w-24 opacity-15" />
              <h2 className="mb-3 text-2xl font-bold text-[#2d2d2d]">
                Our <span className="text-[#f15a29]">Vision</span>
              </h2>
              <p className="text-[#555]">
                A generation of students who don&apos;t fear math — they enjoy
                it. We want every child, in every city and small town, to have
                access to teaching that builds understanding first and marks
                after.
              </p>
            </Reveal>
            <Reveal direction="right" className="card-lift relative overflow-hidden rounded-3xl bg-[#fff5f2] p-8 shadow-sm">
              <Compass className="pointer-events-none absolute -right-2 -top-2 h-24 w-24 opacity-20" />
              <h2 className="mb-3 text-2xl font-bold text-[#2d2d2d]">
                Our <span className="text-[#f15a29]">Mission</span>
              </h2>
              <p className="text-[#555]">
                Make mathematics fun and accessible through live, interactive,
                personalised classes — fixing foundations, killing math anxiety,
                and building lifelong confidence, one lesson at a time.
              </p>
            </Reveal>
          </div>

          {/* Stats */}
          <Reveal delay={120} className="mt-6 grid grid-cols-2 gap-4 rounded-3xl bg-[#2d2d2d] p-6 text-center text-white md:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="py-2">
                <div className="text-3xl font-extrabold text-[#ff8a5c]">{s.value}</div>
                <div className="text-sm text-white/70">{s.label}</div>
              </div>
            ))}
          </Reveal>
        </section>

        {/* ===== Our Story ===== */}
        <section className="relative mx-auto mt-16 max-w-6xl px-4">
          <Reveal className="mb-10 text-center">
            <span className="mb-4 inline-block rounded-full bg-[#fff5f2] px-4 py-1.5 text-sm font-semibold text-[#f15a29] shadow-sm">
              📖 Our story
            </span>
            <h2 className="text-3xl font-bold text-[#2d2d2d] md:text-4xl">
              How <span className="squiggle-underline text-[#f15a29]">Edzoro</span> came to be
            </h2>
          </Reveal>

          <div className="relative">
            <div className="absolute left-4 top-0 h-full w-0.5 bg-[#f15a29]/20 md:left-1/2" />
            <div className="space-y-6">
              {milestones.map((m, i) => (
                <Reveal
                  key={m.year}
                  direction={i % 2 === 0 ? "left" : "right"}
                  delay={80}
                  className={`relative md:w-1/2 ${i % 2 === 0 ? "md:pr-10" : "md:ml-auto md:pl-10"}`}
                >
                  <div className="ml-10 rounded-3xl border border-[#f15a29]/10 bg-white p-6 shadow-sm md:ml-0">
                    <div className="mb-1 flex items-center gap-3">
                      <span className="rounded-full bg-[#f15a29] px-3 py-0.5 text-xs font-bold text-white">
                        {m.year}
                      </span>
                      <h3 className="font-bold text-[#2d2d2d]">{m.title}</h3>
                    </div>
                    <p className="text-sm text-[#666]">{m.text}</p>
                  </div>
                  <span
                    className={`absolute left-2.5 top-6 h-3.5 w-3.5 rounded-full border-2 border-white bg-[#f15a29] shadow ${
                      i % 2 === 0 ? "md:left-auto md:right-[-7px]" : "md:left-[-7px]"
                    }`}
                  />
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ===== Teachers' approach ===== */}
        <section className="relative mx-auto mt-16 max-w-6xl px-4">
          <Reveal className="mb-10 text-center">
            <span className="mb-4 inline-block rounded-full bg-[#f5f7ff] px-4 py-1.5 text-sm font-semibold text-[#f15a29] shadow-sm">
              ✏️ In the classroom
            </span>
            <h2 className="text-3xl font-bold text-[#2d2d2d] md:text-4xl">
              Our Teachers&apos; <span className="text-[#f15a29]">Approach</span>
            </h2>
          </Reveal>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {approach.map((a, i) => (
              <Reveal key={a.title} delay={i * 90} className="card-lift rounded-3xl bg-white p-6 shadow-sm">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#fff5f2]">
                  <a.Doodle className="h-10 w-10" />
                </div>
                <h3 className="mb-2 font-bold text-[#2d2d2d]">{a.title}</h3>
                <p className="text-sm text-[#666]">{a.text}</p>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ===== CTA ===== */}
        <section className="mx-auto my-16 max-w-6xl px-4">
          <Reveal className="relative overflow-hidden rounded-[2rem] bg-[#f15a29] px-6 py-14 text-center text-white">
            <div className="pointer-events-none absolute inset-0 bg-dotgrid opacity-20" />
            <Sparkle className="pointer-events-none absolute left-10 top-8 h-6 w-6 animate-wiggle" />
            <Sparkle className="pointer-events-none absolute right-12 bottom-8 h-5 w-5 animate-wiggle" style={{ animationDelay: "-1.5s" }} />
            <h2 className="relative mb-3 text-3xl font-bold md:text-4xl">
              Ready to see the Edzoro difference?
            </h2>
            <p className="relative mx-auto mb-8 max-w-xl text-white/85">
              Start with a free demo class — no payment, no pressure. Or talk to
              our team on WhatsApp and pick the right plan for your child.
            </p>
            <div className="relative flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/#book-demo"
                className="inline-flex items-center gap-2 rounded-full bg-white px-8 py-3.5 text-lg font-bold text-[#f15a29] shadow-[0_5px_0_0_#c94a20] transition-all duration-200 hover:shadow-[0_2px_0_0_#c94a20] hover:translate-y-[3px] active:shadow-none active:translate-y-[5px]"
              >
                Book a Free Demo
              </Link>
              <WhatsAppBuyButton
                size="lg"
                message="Hi Edzoro! 👋 I read about you on the About page and want to know more about your math courses."
                label="Chat on WhatsApp"
              />
            </div>
          </Reveal>
        </section>

        <Footer />
      </main>
      <WhatsAppFloatingButton />
    </div>
  );
}
