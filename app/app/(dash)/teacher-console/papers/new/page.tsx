import Link from "next/link";
import { ArrowLeft, AlertCircle } from "lucide-react";
import { requireUser } from "@/lib/app/auth";
import { getDb } from "@/lib/app/store";
import { myStudentIds } from "@/lib/app/access";
import PaperBuilder from "@/components/app/PaperBuilder";

export const dynamic = "force-dynamic";
export const metadata = { title: "New question paper" };

const FALLBACK_CHAPTERS = [
  "Integers",
  "Fractions and Decimals",
  "Simple Equations",
  "Lines and Angles",
  "Triangles",
  "Comparing Quantities",
  "Rational Numbers",
  "Linear Equations in One Variable",
  "Understanding Quadrilaterals",
  "Squares and Square Roots",
  "Cubes and Cube Roots",
  "Algebraic Expressions",
  "Mensuration",
  "Exponents and Powers",
  "Direct and Inverse Proportions",
  "Factorisation",
  "Introduction to Graphs",
];

export default async function NewPaperPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const user = await requireUser("teacher");
  const { error } = await searchParams;
  const db = await getDb();

  const ids = new Set(myStudentIds(db, user.id));
  const students = db.users
    .filter((u) => ids.has(u.id))
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((u) => ({ id: u.id, name: u.name, grade: u.grade }));

  const chapters = Array.from(
    new Set([
      ...db.papers.flatMap((paper) => paper.questions.map((q) => q.chapter)),
      ...Object.values(db.progress).flatMap((chapters) => chapters.map((c) => c.chapter)),
      ...FALLBACK_CHAPTERS,
    ]),
  )
    .filter(Boolean)
    .sort();

  const errorMessage =
    error === "window"
      ? "The due date must be after the opening time."
      : error === "questions"
        ? "Add at least one question with a prompt."
        : error === "mcq"
          ? "Every MCQ needs at least two options and one marked correct."
          : error === "students"
            ? "Select at least one student."
            : error
              ? "Check the paper details and try again."
              : null;

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <div>
        <Link
          href="/app/teacher-console/papers"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#777] hover:text-[#f15a29]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to papers
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-[#2d2d2d]">Create a question paper</h1>
        <p className="mt-1 text-sm text-[#777]">
          Mix MCQs with written questions. Choose the students and the exact window
          they can attempt it.
        </p>
      </div>

      {errorMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-[#fca5a5] bg-[#fef2f2] px-4 py-3 text-sm text-[#dc2626]">
          <AlertCircle className="h-4 w-4" /> {errorMessage}
        </div>
      )}

      <PaperBuilder students={students} chapters={chapters} />
    </div>
  );
}
