import type {
  ChapterProgress,
  ClassSession,
  DB,
  Homework,
  Recording,
  TestScore,
} from "@/lib/app/types";
import { daysUntil, fmtDateTime, fmtTime } from "@/lib/app/format";

export type Insight = {
  tone: "good" | "warn" | "focus";
  title: string;
  body: string;
};

export type FocusItem = {
  chapter: string;
  mastery: number;
  accuracy: number;
  why: string;
  action: string;
};

export type DayPlan = { day: string; chapter: string; task: string; minutes: number };

export type Intelligence = {
  readiness: number;
  predicted: number;
  avgMastery: number;
  attendance: number;
  homeworkRate: number;
  trend: number;
  streak: number;
  strengths: ChapterProgress[];
  focus: FocusItem[];
  insights: Insight[];
  weeklyPlan: DayPlan[];
  nextClass: ClassSession | null;
  pendingHomework: Homework[];
  chapters: ChapterProgress[];
  tests: TestScore[];
  bookmarked: Recording[];
};

const clamp = (n: number, min = 0, max = 100) => Math.min(max, Math.max(min, n));

function mean(values: number[]) {
  if (!values.length) return 0;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

export function buildIntelligence(db: DB, studentId: string): Intelligence {
  const chapters = db.progress[studentId] ?? [];
  const tests = [...(db.tests[studentId] ?? [])].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  );
  const attendanceRow = db.attendance[studentId] ?? { present: 0, total: 0 };
  const attendance = attendanceRow.total
    ? (attendanceRow.present / attendanceRow.total) * 100
    : 0;

  const homework = db.homework.filter((h) => h.studentId === studentId);
  const done = homework.filter((h) => h.status === "submitted" || h.status === "graded");
  const homeworkRate = homework.length ? (done.length / homework.length) * 100 : 100;
  const pendingHomework = homework
    .filter((h) => h.status === "pending" || h.status === "late")
    .sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime());

  const avgMastery = mean(chapters.map((c) => c.mastery));
  const lastTest = tests.length ? (tests[tests.length - 1].score / tests[tests.length - 1].max) * 100 : avgMastery;
  const firstTest = tests.length ? (tests[0].score / tests[0].max) * 100 : avgMastery;
  const trend = Math.round(lastTest - firstTest);

  const readiness = Math.round(
    0.55 * avgMastery + 0.2 * attendance + 0.15 * homeworkRate + 0.1 * lastTest,
  );
  const predicted = clamp(Math.round(readiness * 0.94 + 4), 40, 98);

  const sorted = [...chapters].sort((a, b) => b.mastery - a.mastery);
  const strengths = sorted.slice(0, 2);
  const weakest = [...chapters].sort((a, b) => a.mastery - b.mastery).slice(0, 3);

  const focus: FocusItem[] = weakest.map((c) => {
    const why =
      c.mastery < 60
        ? `Only ${Math.round(c.mastery)}% mastery and ${Math.round(c.accuracy)}% accuracy — this chapter is holding your overall score back.`
        : c.sessions <= 2
          ? `You have practised this only ${c.sessions} time${c.sessions === 1 ? "" : "s"}, so the ideas are not sticky yet.`
          : `Accuracy is ${Math.round(c.accuracy)}% — the concepts are there, the execution needs a polish.`;
    const action =
      c.mastery < 60
        ? "Start with the class recording, then do 5 easy questions before the hard ones."
        : c.sessions <= 2
          ? "Book a doubt slot and do one full worksheet this week."
          : "Do a 15-minute timed drill and check every step.";
    return { chapter: c.chapter, mastery: c.mastery, accuracy: c.accuracy, why, action };
  });

  const nextClass =
    db.classes
      .filter((c) => c.studentId === studentId && c.status === "upcoming")
      .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime())[0] ?? null;

  const missed = db.classes.filter(
    (c) => c.studentId === studentId && c.status === "missed",
  ).length;

  const insights: Insight[] = [];
  if (focus[0]) {
    insights.push({
      tone: "focus",
      title: `Focus chapter: ${focus[0].chapter}`,
      body: `${Math.round(focus[0].mastery)}% mastery. ${focus[0].action}`,
    });
  }
  if (trend > 0) {
    insights.push({
      tone: "good",
      title: `Test scores up ${trend} points`,
      body: "Your last test was your best yet. Whatever you changed, keep doing it.",
    });
  } else if (trend < 0) {
    insights.push({
      tone: "warn",
      title: `Test scores dipped ${Math.abs(trend)} points`,
      body: "Slow down on word problems and re-do the last worksheet before the next test.",
    });
  }
  if (pendingHomework[0]) {
    const days = daysUntil(pendingHomework[0].dueAt);
    insights.push({
      tone: days <= 1 ? "warn" : "focus",
      title: `${pendingHomework.length} homework pending`,
      body: `“${pendingHomework[0].title}” is due ${days <= 0 ? "today" : `in ${days} day${days === 1 ? "" : "s"}`}.`,
    });
  }
  if (attendance < 90) {
    insights.push({
      tone: "warn",
      title: `Attendance at ${Math.round(attendance)}%`,
      body: "Every missed class costs about two practice sessions to recover. Try not to skip two in a row.",
    });
  } else {
    insights.push({
      tone: "good",
      title: `Attendance at ${Math.round(attendance)}%`,
      body: "You have been showing up consistently — that is the single biggest predictor of improvement.",
    });
  }
  if (missed > 0) {
    insights.push({
      tone: "warn",
      title: "One class needs a catch-up",
      body: "You missed Geometry — Angles in Triangles. Watch the recording, then ask Priya for a 10-minute recap.",
    });
  }
  if (strengths[0]) {
    insights.push({
      tone: "good",
      title: `${strengths[0].chapter} is your superpower`,
      body: `${Math.round(strengths[0].mastery)}% mastery. Use it to build confidence before harder chapters.`,
    });
  }

  const planChapters = focus.length ? focus.map((f) => f.chapter) : chapters.slice(0, 3).map((c) => c.chapter);
  const weeklyPlan: DayPlan[] = [
    { day: "Mon", chapter: planChapters[0] ?? "Revision", task: "Re-watch the class recording, then 5 easy questions", minutes: 25 },
    { day: "Tue", chapter: planChapters[0] ?? "Revision", task: "Timed drill — 10 questions, check every step", minutes: 20 },
    { day: "Wed", chapter: planChapters[1] ?? "Revision", task: "Guided practice with your teacher", minutes: 45 },
    { day: "Thu", chapter: planChapters[1] ?? "Revision", task: "Word problems — write the equation before solving", minutes: 25 },
    { day: "Fri", chapter: planChapters[2] ?? "Revision", task: "Mixed revision of the week", minutes: 30 },
    { day: "Sat", chapter: strengths[0]?.chapter ?? "Revision", task: "Doubt session + weekly self-test", minutes: 45 },
    { day: "Sun", chapter: "Rest", task: "No math. Recharge.", minutes: 0 },
  ];

  const bookmarked = db.recordings.filter((r) => r.studentId === studentId && r.bookmarked);
  const streak = 6;

  return {
    readiness,
    predicted,
    avgMastery,
    attendance,
    homeworkRate,
    trend,
    streak,
    strengths,
    focus,
    insights,
    weeklyPlan,
    nextClass,
    pendingHomework,
    chapters,
    tests,
    bookmarked,
  };
}

const has = (q: string, words: string[]) => words.some((w) => q.includes(w));

/** Deterministic "Edzoro Intelligence" assistant grounded in the student's data. */
export function answerQuestion(question: string, intel: Intelligence, teacherName: string): string {
  const q = question.toLowerCase();

  if (has(q, ["study", "plan", "today", "should i do", "what next", "schedule my"])) {
    const today = intel.weeklyPlan[0];
    const top = intel.focus[0];
    return [
      `Here's your plan for today, based on your data:`,
      ``,
      `1. ${today.minutes} min — ${today.task} (${today.chapter}).`,
      `2. 10 min — redo the two questions you got wrong in your last homework.`,
      top ? `3. Finish with 5 minutes on ${top.chapter} — it is your lowest mastery at ${Math.round(top.mastery)}%.` : ``,
      ``,
      `Keep it to one focused sitting. Consistency beats marathon sessions.`,
    ]
      .filter(Boolean)
      .join("\n");
  }

  if (has(q, ["weak", "improve", "struggle", "hard", "worst", "focus"])) {
    return [
      `Your three focus chapters right now:`,
      ...intel.focus.map(
        (f, i) =>
          `${i + 1}. ${f.chapter} — ${Math.round(f.mastery)}% mastery, ${Math.round(f.accuracy)}% accuracy.\n   ${f.action}`,
      ),
      ``,
      `Start with ${intel.focus[0]?.chapter ?? "the first one"} for 20 minutes today. Small and specific wins.`,
    ].join("\n");
  }

  if (has(q, ["class", "next session", "when do i", "join"])) {
    if (!intel.nextClass) return "You have no upcoming classes scheduled. Ask Priya to book your next slot.";
    return [
      `Your next class is “${intel.nextClass.title}”.`,
      `📅 ${fmtDateTime(intel.nextClass.startsAt)} (${intel.nextClass.durationMins} min)`,
      `👩‍🏫 ${teacherName}`,
      ``,
      intel.nextClass.topicNote ? `Before you join: ${intel.nextClass.topicNote}` : `Come 2 minutes early with your notebook ready.`,
    ].join("\n");
  }

  if (has(q, ["homework", "assignment", "due", "submit"])) {
    if (!intel.pendingHomework.length) return "You're all caught up — no pending homework. 🎉";
    return [
      `You have ${intel.pendingHomework.length} homework pending:`,
      ...intel.pendingHomework.map((h) => {
        const d = daysUntil(h.dueAt);
        return `• ${h.title} — due ${d <= 0 ? "today" : `in ${d} day${d === 1 ? "" : "s"}`}`;
      }),
      ``,
      `Do the easiest question first. Starting is the hard part.`,
    ].join("\n");
  }

  if (has(q, ["score", "test", "exam", "predict", "marks", "percentage"])) {
    const last = intel.tests[intel.tests.length - 1];
    return [
      `Predicted board score: ${intel.predicted}%.`,
      `That comes from mastery (${Math.round(intel.avgMastery)}%), attendance (${Math.round(intel.attendance)}%) and homework consistency (${Math.round(intel.homeworkRate)}%).`,
      last ? `Your last test: ${last.score}/${last.max} (${Math.round((last.score / last.max) * 100)}%).` : ``,
      intel.trend >= 0
        ? `Your scores are trending up ${intel.trend} points. Keep the current routine.`
        : `Scores are down ${Math.abs(intel.trend)} points — let's fix the basics before the next test.`,
      ``,
      `The fastest lever: ${intel.focus[0]?.chapter ?? "your weakest chapter"}.`,
    ]
      .filter(Boolean)
      .join("\n");
  }

  if (has(q, ["progress", "how am i", "doing", "report", "overall"])) {
    return [
      `You're at ${intel.readiness}% overall readiness.`,
      `• Mastery: ${Math.round(intel.avgMastery)}%`,
      `• Attendance: ${Math.round(intel.attendance)}%`,
      `• Homework on time: ${Math.round(intel.homeworkRate)}%`,
      `• Test trend: ${intel.trend >= 0 ? "+" : ""}${intel.trend} points`,
      ``,
      `Strongest: ${intel.strengths[0]?.chapter ?? "—"} (${Math.round(intel.strengths[0]?.mastery ?? 0)}%).`,
      `Needs love: ${intel.focus[0]?.chapter ?? "—"} (${Math.round(intel.focus[0]?.mastery ?? 0)}%).`,
    ].join("\n");
  }

  if (has(q, ["recording", "watch", "revise", "revision", "video"])) {
    const recs = intel.bookmarked.length
      ? intel.bookmarked
      : intel.chapters.slice(0, 2).map((c) => ({ title: c.chapter, recordedAt: c.lastPracticed }));
    return [
      `Best recordings to revisit:`,
      ...recs.map((r) => `• ${r.title}`),
      ``,
      `Watch at 1.25×, pause at the worked examples, and try the question before the teacher solves it.`,
    ].join("\n");
  }

  if (has(q, ["teacher", "priya", "doubt", "ask"])) {
    return [
      `Your teacher is ${teacherName}.`,
      `You can message her from My Teacher, or use the doubt slot on Saturday at 11:00 AM.`,
      ``,
      `Tip: send a photo of your attempt, not just the question. Teachers can help much faster that way.`,
    ].join("\n");
  }

  if (has(q, ["tired", "motivat", "give up", "hard", "stress", "anxious"])) {
    return [
      `Math feeling hard is normal — it means you're at the edge of your comfort zone, which is exactly where learning happens.`,
      ``,
      `Look at your own data: you've improved ${Math.max(intel.trend, 0)} points on tests and your attendance is ${Math.round(intel.attendance)}%. You are not stuck — you are compounding.`,
      ``,
      `Do just one question now. That's it. Momentum will do the rest.`,
    ].join("\n");
  }

  return [
    `Here's your snapshot: ${intel.readiness}% readiness, ${Math.round(intel.avgMastery)}% average mastery, ${intel.streak}-day streak.`,
    ``,
    `Ask me things like:`,
    `• “What should I study today?”`,
    `• “Which chapter is my weakest?”`,
    `• “What's my predicted score?”`,
    `• “When is my next class?”`,
  ].join("\n");
}

export function nextClassCountdown(intel: Intelligence) {
  if (!intel.nextClass) return null;
  return fmtTime(intel.nextClass.startsAt);
}
