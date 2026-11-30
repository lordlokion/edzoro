"use client";

import * as React from "react";
import { AlignLeft, CalendarClock, CheckCircle2, ListChecks, PenLine, Plus, Trash2, Users } from "lucide-react";
import { createPaperAction } from "@/app/app/actions-papers";
import { cn } from "@/lib/utils";

type Student = { id: string; name: string; grade?: number };
type DraftType = "mcq" | "short" | "descriptive";

type Draft = {
  key: string;
  type: DraftType;
  prompt: string;
  chapter: string;
  topic: string;
  marks: number;
  options: string[];
  correct: number;
  modelAnswer: string;
};

function key() {
  return Math.random().toString(36).slice(2, 9);
}

function makeDraft(type: DraftType, chapter: string): Draft {
  return {
    key: key(),
    type,
    prompt: "",
    chapter,
    topic: "",
    marks: type === "mcq" ? 1 : 2,
    options: type === "mcq" ? ["", "", "", ""] : [],
    correct: 0,
    modelAnswer: "",
  };
}

const typeMeta: Record<DraftType, { label: string; icon: React.ElementType; hint: string }> = {
  mcq: { label: "MCQ", icon: ListChecks, hint: "Auto-marked the moment the student submits." },
  short: { label: "Short answer", icon: PenLine, hint: "You mark this by hand with feedback." },
  descriptive: { label: "Long answer", icon: AlignLeft, hint: "Step-by-step working, marked by you." },
};

export default function PaperBuilder({
  students,
  chapters,
}: {
  students: Student[];
  chapters: string[];
}) {
  const defaultChapter = chapters[0] ?? "Mathematics";
  const [questions, setQuestions] = React.useState<Draft[]>([makeDraft("mcq", defaultChapter)]);
  const [selected, setSelected] = React.useState<string[]>([]);
  const [error, setError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const totalMarks = questions.reduce((sum, q) => sum + (Number(q.marks) || 0), 0);

  function update(index: number, patch: Partial<Draft>) {
    setQuestions((current) =>
      current.map((question, i) => (i === index ? { ...question, ...patch } : question)),
    );
  }

  function add(type: DraftType) {
    setQuestions((current) => [...current, makeDraft(type, defaultChapter)]);
  }

  function remove(index: number) {
    setQuestions((current) => current.filter((_, i) => i !== index));
  }

  function toggleStudent(id: string) {
    setSelected((current) =>
      current.includes(id) ? current.filter((s) => s !== id) : [...current, id],
    );
  }

  function validate(): string | null {
    if (!questions.length) return "Add at least one question.";
    for (const [index, question] of questions.entries()) {
      if (!question.prompt.trim()) return `Question ${index + 1} needs a prompt.`;
      if (!Number(question.marks) || Number(question.marks) < 1) {
        return `Question ${index + 1} needs marks of at least 1.`;
      }
      if (question.type === "mcq") {
        const options = question.options.map((o) => o.trim()).filter(Boolean);
        if (options.length < 2) return `Question ${index + 1} needs at least two options.`;
        if (!question.options[question.correct]?.trim()) {
          return `Question ${index + 1}: mark a correct option.`;
        }
      }
    }
    if (!selected.length) return "Select at least one student.";
    return null;
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    const message = validate();
    if (message) {
      event.preventDefault();
      setError(message);
      return;
    }
    setError(null);
    setSubmitting(true);
  }

  return (
    <form action={createPaperAction} onSubmit={onSubmit} className="space-y-5">
      <input type="hidden" name="questions" value={JSON.stringify(questions)} />

      <section className="rounded-2xl border border-[#ececec] bg-white p-5">
        <h2 className="text-sm font-bold text-[#2d2d2d]">Paper details</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="text-xs font-semibold text-[#555] sm:col-span-2">
            Title
            <input
              name="title"
              required
              placeholder="e.g. Linear Equations — Practice Set 2"
              className="mt-1 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 py-2.5 text-sm font-normal outline-none focus:border-[#f15a29] focus:bg-white"
            />
          </label>
          <label className="text-xs font-semibold text-[#555]">
            Paper type
            <select
              name="kind"
              defaultValue="chapter"
              className="mt-1 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 py-2.5 text-sm font-normal outline-none focus:border-[#f15a29]"
            >
              <option value="chapter">Chapter test</option>
              <option value="mock">Full mock</option>
            </select>
          </label>
          <label className="text-xs font-semibold text-[#555]">
            Chapter
            <input
              name="chapter"
              list="paper-chapters"
              defaultValue={defaultChapter}
              className="mt-1 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 py-2.5 text-sm font-normal outline-none focus:border-[#f15a29] focus:bg-white"
            />
          </label>
          <label className="text-xs font-semibold text-[#555] sm:col-span-2">
            Instructions for the student
            <textarea
              name="description"
              required
              rows={2}
              placeholder="Show every step. Calculator not allowed."
              className="mt-1 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 py-2.5 text-sm font-normal outline-none focus:border-[#f15a29] focus:bg-white"
            />
          </label>
          <label className="text-xs font-semibold text-[#555]">
            Duration (minutes)
            <input
              name="durationMins"
              type="number"
              min={5}
              max={240}
              defaultValue={30}
              className="mt-1 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 py-2.5 text-sm font-normal outline-none focus:border-[#f15a29] focus:bg-white"
            />
          </label>
          <label className="text-xs font-semibold text-[#555]">
            Attempts allowed
            <input
              name="maxAttempts"
              type="number"
              min={1}
              max={10}
              defaultValue={1}
              className="mt-1 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 py-2.5 text-sm font-normal outline-none focus:border-[#f15a29] focus:bg-white"
            />
          </label>
          <label className="text-xs font-semibold text-[#555]">
            Opens (IST, optional)
            <input
              name="opensAt"
              type="datetime-local"
              className="mt-1 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 py-2.5 text-sm font-normal outline-none focus:border-[#f15a29] focus:bg-white"
            />
          </label>
          <label className="text-xs font-semibold text-[#555]">
            Due (IST, optional)
            <input
              name="dueAt"
              type="datetime-local"
              className="mt-1 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 py-2.5 text-sm font-normal outline-none focus:border-[#f15a29] focus:bg-white"
            />
          </label>
        </div>
        <datalist id="paper-chapters">
          {chapters.map((chapter) => (
            <option key={chapter} value={chapter} />
          ))}
        </datalist>
      </section>

      <section className="rounded-2xl border border-[#ececec] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ListChecks className="h-4 w-4 text-[#f15a29]" />
            <h2 className="text-sm font-bold text-[#2d2d2d]">Questions</h2>
            <span className="rounded-full bg-[#faf9f9] px-2 py-0.5 text-[10px] font-bold text-[#777]">
              {questions.length} questions · {totalMarks} marks
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => add("mcq")}
              className="inline-flex items-center gap-1 rounded-lg bg-[#fff5f2] px-2.5 py-1.5 text-[10px] font-bold text-[#f15a29] hover:bg-[#ffe8e0]"
            >
              <Plus className="h-3 w-3" /> MCQ
            </button>
            <button
              type="button"
              onClick={() => add("short")}
              className="inline-flex items-center gap-1 rounded-lg bg-[#faf9f9] px-2.5 py-1.5 text-[10px] font-bold text-[#555] hover:bg-[#f1f1f1]"
            >
              <Plus className="h-3 w-3" /> Short
            </button>
            <button
              type="button"
              onClick={() => add("descriptive")}
              className="inline-flex items-center gap-1 rounded-lg bg-[#faf9f9] px-2.5 py-1.5 text-[10px] font-bold text-[#555] hover:bg-[#f1f1f1]"
            >
              <Plus className="h-3 w-3" /> Long
            </button>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {questions.map((question, index) => {
            const meta = typeMeta[question.type];
            return (
              <div key={question.key} className="rounded-xl border border-[#f1f1f1] p-3.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#2d2d2d] text-[10px] font-bold text-white">
                    {index + 1}
                  </span>
                  <select
                    value={question.type}
                    onChange={(e) => {
                      const type = e.target.value as DraftType;
                      update(index, {
                        type,
                        options: type === "mcq" ? ["", "", "", ""] : [],
                        correct: 0,
                        marks: type === "mcq" ? 1 : question.marks,
                      });
                    }}
                    className="rounded-lg border border-[#e5e5e5] bg-[#fafafa] px-2 py-1 text-[11px] font-semibold outline-none focus:border-[#f15a29]"
                  >
                    <option value="mcq">MCQ</option>
                    <option value="short">Short answer</option>
                    <option value="descriptive">Long answer</option>
                  </select>
                  <span className="text-[10px] text-[#999]">{meta.hint}</span>
                  <button
                    type="button"
                    onClick={() => remove(index)}
                    className="ml-auto inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-bold text-[#dc2626] hover:bg-[#fef2f2]"
                  >
                    <Trash2 className="h-3 w-3" /> Remove
                  </button>
                </div>

                <textarea
                  value={question.prompt}
                  onChange={(e) => update(index, { prompt: e.target.value })}
                  rows={2}
                  placeholder={
                    question.type === "mcq"
                      ? "Question text…"
                      : "Question text. Add the steps you expect in the model answer."
                  }
                  className="mt-2 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 py-2 text-sm outline-none focus:border-[#f15a29] focus:bg-white"
                />

                <div className="mt-2 grid gap-2 sm:grid-cols-[1fr_90px_90px]">
                  <input
                    value={question.chapter}
                    onChange={(e) => update(index, { chapter: e.target.value })}
                    list="paper-chapters"
                    placeholder="Chapter"
                    className="rounded-lg border border-[#e5e5e5] bg-[#fafafa] px-2.5 py-1.5 text-xs outline-none focus:border-[#f15a29] focus:bg-white"
                  />
                  <input
                    value={question.marks}
                    onChange={(e) => update(index, { marks: Number(e.target.value) })}
                    type="number"
                    min={1}
                    max={20}
                    placeholder="Marks"
                    className="rounded-lg border border-[#e5e5e5] bg-[#fafafa] px-2.5 py-1.5 text-xs outline-none focus:border-[#f15a29] focus:bg-white"
                  />
                  <input
                    value={question.topic}
                    onChange={(e) => update(index, { topic: e.target.value })}
                    placeholder="Topic (optional)"
                    className="rounded-lg border border-[#e5e5e5] bg-[#fafafa] px-2.5 py-1.5 text-xs outline-none focus:border-[#f15a29] focus:bg-white"
                  />
                </div>

                {question.type === "mcq" && (
                  <div className="mt-2 space-y-1.5">
                    {question.options.map((option, optionIndex) => (
                      <div key={optionIndex} className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => update(index, { correct: optionIndex })}
                          className={cn(
                            "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border",
                            question.correct === optionIndex
                              ? "border-[#16a34a] bg-[#16a34a] text-white"
                              : "border-[#d4d4d4] text-transparent hover:border-[#16a34a]",
                          )}
                          title="Mark as correct"
                        >
                          <CheckCircle2 className="h-3 w-3" />
                        </button>
                        <input
                          value={option}
                          onChange={(e) => {
                            const options = [...question.options];
                            options[optionIndex] = e.target.value;
                            update(index, { options });
                          }}
                          placeholder={`Option ${optionIndex + 1}`}
                          className="flex-1 rounded-lg border border-[#e5e5e5] bg-[#fafafa] px-2.5 py-1.5 text-xs outline-none focus:border-[#f15a29] focus:bg-white"
                        />
                        {question.options.length > 2 && (
                          <button
                            type="button"
                            onClick={() => {
                              const options = question.options.filter((_, i) => i !== optionIndex);
                              update(index, {
                                options,
                                correct:
                                  question.correct === optionIndex
                                    ? 0
                                    : question.correct > optionIndex
                                      ? question.correct - 1
                                      : question.correct,
                              });
                            }}
                            className="text-[#bbb] hover:text-[#dc2626]"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    ))}
                    {question.options.length < 6 && (
                      <button
                        type="button"
                        onClick={() => update(index, { options: [...question.options, ""] })}
                        className="inline-flex items-center gap-1 text-[10px] font-bold text-[#5b6cff] hover:underline"
                      >
                        <Plus className="h-3 w-3" /> Add option
                      </button>
                    )}
                  </div>
                )}

                {question.type !== "mcq" && (
                  <textarea
                    value={question.modelAnswer}
                    onChange={(e) => update(index, { modelAnswer: e.target.value })}
                    rows={2}
                    placeholder="Model answer / marking notes (optional, only you see this)"
                    className="mt-2 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 py-2 text-xs outline-none focus:border-[#f15a29] focus:bg-white"
                  />
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-[#ececec] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[#5b6cff]" />
            <h2 className="text-sm font-bold text-[#2d2d2d]">Assign to students</h2>
            <span className="text-[10px] text-[#999]">{selected.length} selected</span>
          </div>
          <button
            type="button"
            onClick={() =>
              setSelected(selected.length === students.length ? [] : students.map((s) => s.id))
            }
            className="text-[10px] font-bold text-[#5b6cff] hover:underline"
          >
            {selected.length === students.length ? "Clear all" : "Select all"}
          </button>
        </div>

        {students.length === 0 ? (
          <p className="mt-3 rounded-xl bg-[#fffbeb] p-3 text-xs text-[#b45309]">
            No students are assigned to you yet. Ask the admin to assign students first.
          </p>
        ) : (
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {students.map((student) => (
              <label
                key={student.id}
                className={cn(
                  "flex cursor-pointer items-center gap-2.5 rounded-xl border p-2.5 transition-colors",
                  selected.includes(student.id)
                    ? "border-[#f15a29] bg-[#fff5f2]"
                    : "border-[#ececec] hover:border-[#f15a29]/30",
                )}
              >
                <input
                  type="checkbox"
                  name="studentIds"
                  value={student.id}
                  checked={selected.includes(student.id)}
                  onChange={() => toggleStudent(student.id)}
                  className="h-4 w-4 accent-[#f15a29]"
                />
                <span className="text-xs font-semibold text-[#2d2d2d]">{student.name}</span>
                <span className="text-[10px] text-[#999]">Grade {student.grade ?? "—"}</span>
              </label>
            ))}
          </div>
        )}
      </section>

      {error && (
        <div className="rounded-xl border border-[#fca5a5] bg-[#fef2f2] px-4 py-3 text-sm text-[#dc2626]">
          {error}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#ececec] bg-white p-4">
        <div className="flex items-center gap-2 text-[11px] text-[#999]">
          <CalendarClock className="h-3.5 w-3.5" />
          Students see this paper only inside the window you set.
        </div>
        <button
          type="submit"
          disabled={submitting || students.length === 0}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#f15a29] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#d94e22] disabled:opacity-50"
        >
          {submitting ? "Publishing…" : "Publish & assign"}
        </button>
      </div>
    </form>
  );
}
