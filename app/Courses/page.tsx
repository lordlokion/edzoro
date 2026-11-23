import Link from "next/link";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Approach from "@/components/Approach";
import Roadmap from "@/components/Roadmap";
import Coursetab from "@/components/Coursetab";
import CourseCurriculum from "@/components/CourseCurriculum";
import CourseFaq from "@/components/CourseFaq";
import { GradeProvider } from "@/components/GradeContext";
import Footer from "@/components/Footer";
import Form from "@/components/Form";
import Reveal from "@/components/Reveal";
import { WhatsAppFloatingButton, WhatsAppBuyButton } from "@/components/WhatsApp";
import {
  OpenBook,
  Pencil,
  Calculator,
  Compass,
  Sparkle,
  PiDoodle,
  Diary,
  Ruler,
} from "@/components/Doodles";

export const metadata: Metadata = {
  title: "Online Math Course (Grade UKG–10) — Plans, Syllabus & Pricing",
  description:
    "Explore Edzoro's online Mathematics course for Grade UKG–10 — grade-wise syllabus, live classes, weekly practice and mentor support. Plans from ₹6,999. Enroll on WhatsApp (+91 84271 28631).",
  alternates: { canonical: "https://www.edzoro.com/Courses" },
};

const stats = [
  { value: "50,000+", label: "Teaching hours" },
  { value: "100+", label: "Expert trainers" },
  { value: "10+", label: "Countries" },
  { value: "800+", label: "Parent reviews" },
];

const courseSchema = {
  "@context": "https://schema.org",
  "@type": "Course",
  name: "Edzoro Online Mathematics Course (Grade UKG–10)",
  description:
    "Live, interactive online Mathematics classes for students in Grade UKG–10, aligned with CBSE, ICSE and state boards. Grade-wise syllabus with weekly practice and parent progress reports.",
  provider: {
    "@type": "EducationalOrganization",
    name: "Edzoro",
    sameAs: "https://www.edzoro.com",
  },
  offers: [
    {
      "@type": "Offer",
      name: "Apprentice Ninja — 40 sessions",
      price: "6999",
      priceCurrency: "INR",
      availability: "https://schema.org/InStock",
      url: "https://www.edzoro.com/Courses",
    },
    {
      "@type": "Offer",
      name: "Warrior Ninja — 80 sessions",
      price: "13999",
      priceCurrency: "INR",
      availability: "https://schema.org/InStock",
      url: "https://www.edzoro.com/Courses",
    },
    {
      "@type": "Offer",
      name: "Master Ninja — 120 sessions",
      price: "21999",
      priceCurrency: "INR",
      availability: "https://schema.org/InStock",
      url: "https://www.edzoro.com/Courses",
    },
  ],
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "How do the live classes work?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Every class is live with a real teacher — never a recorded video. Students join from a laptop, tablet or phone, solve problems on screen with the teacher, and get instant feedback. You can choose 1-on-1 classes or small groups of 4–6 students.",
      },
    },
    {
      "@type": "Question",
      name: "Which boards and grades do you cover?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "We teach Mathematics only, for Grade UKG to Grade 10. The syllabus is mapped to CBSE, ICSE and state boards, and we adapt the pace to your child's school and current level.",
      },
    },
    {
      "@type": "Question",
      name: "What happens if my child misses a class?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "You get the class recording plus a make-up doubt session. Nothing is lost — and our weekly practice set keeps the chapter fresh until your child is back on track.",
      },
    },
    {
      "@type": "Question",
      name: "How do I pay and enroll?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Tap any Buy on WhatsApp button — your order opens in a chat with our team with the plan already filled in. We confirm the batch, share the payment link (UPI, card or EMI) and set up your child's dashboard the same day.",
      },
    },
    {
      "@type": "Question",
      name: "Can we switch plans later?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. You can upgrade from Apprentice to Warrior or Master at any time — you only pay the difference, and the sessions your child has already completed carry over.",
      },
    },
    {
      "@type": "Question",
      name: "Is there a free demo before I pay?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes — a full 30-minute live demo class with no payment and no obligation. Your child solves real problems with the teacher, and you get an honest assessment of where they stand.",
      },
    },
  ],
};

export default function Courses() {
  return (
    <div className="min-h-screen bg-[#faf9f9]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(courseSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <Navbar />
      <main>
        {/* ===== Hero ===== */}
        <section className="mx-auto max-w-6xl px-2">
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-b from-[#f5f7ff] via-[#eef1ff] to-[#e4e9ff] px-6 pb-24 pt-14 md:pb-28 md:pt-20">
            <div className="pointer-events-none absolute -left-28 -top-28 h-80 w-80 animate-blob bg-[#f15a29]/10" />
            <div
              className="pointer-events-none absolute -bottom-36 -right-24 h-96 w-96 animate-blob bg-indigo-300/20"
              style={{ animationDelay: "-6s" }}
            />
            <div className="pointer-events-none absolute inset-0 bg-dotgrid opacity-60 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />

            {/* Floating stationery */}
            <div className="pointer-events-none absolute inset-0 hidden lg:block" aria-hidden>
              <div
                className="absolute left-[4%] top-[22%] w-20 animate-float"
                style={{ ["--ez-rot" as string]: "-10deg" }}
              >
                <OpenBook />
              </div>
              <div
                className="absolute right-[5%] top-[16%] w-16 animate-float-slow"
                style={{ ["--ez-rot" as string]: "10deg", animationDelay: "-2s" }}
              >
                <Pencil />
              </div>
              <div
                className="absolute left-[7%] bottom-[26%] w-16 animate-float-slow"
                style={{ animationDelay: "-3.4s" }}
              >
                <Diary />
              </div>
              <div
                className="absolute right-[8%] bottom-[24%] w-16 animate-float"
                style={{ ["--ez-rot" as string]: "-6deg", animationDelay: "-1.4s" }}
              >
                <Calculator />
              </div>
              <div className="absolute left-[18%] top-[8%] w-12 animate-bob">
                <Ruler />
              </div>
              <div className="absolute right-[20%] top-[9%] w-10 animate-bob opacity-80">
                <Compass />
              </div>
              <Sparkle className="absolute left-[26%] top-[46%] h-5 w-5 animate-wiggle" />
              <Sparkle
                className="absolute right-[26%] bottom-[16%] h-4 w-4 animate-wiggle"
                style={{ animationDelay: "-1.2s" }}
              />
              <div className="absolute right-[34%] top-[6%] w-8 animate-bob opacity-70">
                <PiDoodle />
              </div>
            </div>

            <div className="relative mx-auto max-w-4xl text-center">
              <Reveal>
                <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#f15a29]/25 bg-white/80 px-4 py-1.5 text-sm font-semibold text-[#f15a29] shadow-sm backdrop-blur-sm">
                  <Sparkle className="h-4 w-4" />
                  Online Mathematics · Grade UKG–10
                </span>
              </Reveal>

              <Reveal delay={120}>
                <div className="relative">
                  <svg
                    className="absolute -left-2 -top-8 hidden h-10 w-10 text-[#f15a29]/25 md:block"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden
                  >
                    <path d="M7.2 6C4.9 7.4 3.5 9.7 3.5 12.6c0 2.6 1.5 4.4 3.7 4.4 2 0 3.4-1.4 3.4-3.3 0-1.9-1.3-3.2-3.1-3.2-.4 0-.8.1-1.1.2.4-1.5 1.4-2.7 2.9-3.6L7.2 6zm9.3 0c-2.3 1.4-3.7 3.7-3.7 6.6 0 2.6 1.5 4.4 3.7 4.4 2 0 3.4-1.4 3.4-3.3 0-1.9-1.3-3.2-3.1-3.2-.4 0-.8.1-1.1.2.4-1.5 1.4-2.7 2.9-3.6L16.5 6z" />
                  </svg>
                  <svg
                    className="absolute -bottom-6 -right-2 hidden h-10 w-10 rotate-180 text-[#f15a29]/25 md:block"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden
                  >
                    <path d="M7.2 6C4.9 7.4 3.5 9.7 3.5 12.6c0 2.6 1.5 4.4 3.7 4.4 2 0 3.4-1.4 3.4-3.3 0-1.9-1.3-3.2-3.1-3.2-.4 0-.8.1-1.1.2.4-1.5 1.4-2.7 2.9-3.6L7.2 6zm9.3 0c-2.3 1.4-3.7 3.7-3.7 6.6 0 2.6 1.5 4.4 3.7 4.4 2 0 3.4-1.4 3.4-3.3 0-1.9-1.3-3.2-3.1-3.2-.4 0-.8.1-1.1.2.4-1.5 1.4-2.7 2.9-3.6L16.5 6z" />
                  </svg>
                  <h1 className="text-4xl font-bold leading-[1.15] text-[#2d2d2d] md:text-5xl lg:text-6xl">
                    Transform your child&apos;s{" "}
                    <span className="relative whitespace-nowrap">
                      <span className="text-[#f15a29]">math skills</span>
                      <svg
                        className="absolute -bottom-2 left-0 w-full"
                        viewBox="0 0 300 14"
                        fill="none"
                        preserveAspectRatio="none"
                        aria-hidden
                      >
                        <path
                          className="animate-draw"
                          d="M4 9 C 60 3, 120 12, 170 7 S 260 4, 296 8"
                          stroke="#f15a29"
                          strokeWidth="5"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>{" "}
                    with Edzoro&apos;s innovative programs
                  </h1>
                </div>
              </Reveal>

              <Reveal delay={240}>
                <p className="mx-auto mt-8 max-w-2xl text-lg text-[#666] md:text-xl">
                  Live, interactive online math classes for Grade UKG–10. One
                  subject, taught brilliantly — so your child stops fearing math
                  and starts enjoying it.
                </p>
              </Reveal>

              <Reveal delay={360}>
                <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
                  <WhatsAppBuyButton
                    size="lg"
                    message="Hi Edzoro! 👋 I want to buy your online math course (50% OFF). Please share the plans and next steps."
                  />
                  <Link
                    href="#book-demo"
                    className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#2d2d2d]/15 bg-white/80 px-7 py-3.5 text-lg font-bold text-[#2d2d2d] backdrop-blur-sm transition-colors hover:border-[#f15a29] hover:text-[#f15a29]"
                  >
                    Try a Free Demo first
                  </Link>
                </div>
              </Reveal>

              <Reveal delay={460}>
                <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm font-medium text-[#666]">
                  <a href="#buy" className="transition-colors hover:text-[#f15a29]">
                    Plans &amp; pricing ↓
                  </a>
                  <a href="#syllabus" className="transition-colors hover:text-[#f15a29]">
                    Full syllabus ↓
                  </a>
                  <a href="#book-demo" className="transition-colors hover:text-[#f15a29]">
                    Free demo ↓
                  </a>
                </div>
              </Reveal>
            </div>
          </div>

          {/* Stats strip */}
          <Reveal
            delay={120}
            className="relative z-10 mx-auto -mt-14 grid max-w-5xl grid-cols-2 gap-y-6 rounded-3xl border border-[#2d2d2d]/5 bg-white px-4 py-7 shadow-[0_20px_50px_-30px_rgba(45,45,45,0.35)] md:-mt-16 md:grid-cols-4 md:px-8"
          >
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <div className="text-2xl font-extrabold text-[#f15a29] md:text-3xl">{s.value}</div>
                <div className="text-xs text-[#777] md:text-sm">{s.label}</div>
              </div>
            ))}
          </Reveal>
        </section>

        <Approach />
        <Roadmap />

        <GradeProvider>
          <Coursetab />
          <CourseCurriculum />
        </GradeProvider>

        <CourseFaq />

        {/* ===== Demo booking ===== */}
        <div id="book-demo" className="relative mt-8 scroll-mt-24 py-6">
          <div className="mx-auto mb-6 max-w-6xl px-4 text-center">
            <Reveal>
              <span className="mb-4 inline-block rounded-full bg-[#fff5f2] px-4 py-1.5 text-sm font-semibold text-[#f15a29] shadow-sm">
                🎟️ No payment needed
              </span>
              <h2 className="text-3xl font-bold text-[#2d2d2d] md:text-4xl">
                Not ready to buy?{" "}
                <span className="text-[#f15a29]">Start with a free demo.</span>
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-[#666]">
                Watch your child solve real problems with our tutors in a
                30-minute live class — then decide. Zero pressure, zero payment.
              </p>
            </Reveal>
          </div>
          <Form />
        </div>

        <Footer />
      </main>
      <WhatsAppFloatingButton />
    </div>
  );
}
