export type Role = "student" | "teacher" | "admin";

export type UserStatus = "active" | "pending" | "rejected";

export type User = {
  id: string;
  role: Role;
  name: string;
  email: string;
  passwordHash: string;
  grade?: number;
  /** Teacher profile id (db.teachers[].id) for students. */
  teacherId?: string;
  /** Undefined on legacy rows is treated as active. */
  status?: UserStatus;
  /** Set when the account owner proves control of the email address. */
  emailVerifiedAt?: string;
  /** Bumped on password reset to invalidate existing sessions. */
  sessionVersion?: number;
  avatarTone: string;
  joined: string;
};

export type AuthTokenKind = "verify" | "reset";

export type AuthToken = {
  id: string;
  userId: string;
  kind: AuthTokenKind;
  /** SHA-256 of the raw token; the raw value only ever lives in the email link. */
  tokenHash: string;
  createdAt: string;
  expiresAt: string;
  usedAt?: string;
};

export type Teacher = {
  id: string;
  userId: string;
  name: string;
  headline: string;
  bio: string;
  rating: number;
  reviews: number;
  years: number;
  specialties: string[];
  availability: { day: string; slots: string[] }[];
};

export type ClassSession = {
  id: string;
  studentId: string;
  teacherId: string;
  title: string;
  chapter: string;
  startsAt: string;
  durationMins: number;
  status: "upcoming" | "completed" | "missed" | "cancelled" | "rescheduled";
  joinUrl: string;
  /** Teacher user id that scheduled the session (legacy rows omit it). */
  createdBy?: string;
  topicNote?: string;
  reschedule?: {
    status: "pending" | "approved" | "declined";
    requestedFor: string;
    reason: string;
  } | null;
};

export type Recording = {
  id: string;
  studentId: string;
  title: string;
  chapter: string;
  recordedAt: string;
  durationMins: number;
  bookmarked: boolean;
  notes: string[];
  materials: { name: string; kind: "pdf" | "notes" }[];
};

export type HomeworkQuestion = {
  id: string;
  prompt: string;
  type: "short" | "upload" | "mcq";
  options?: string[];
};

export type Homework = {
  id: string;
  studentId: string;
  title: string;
  chapter: string;
  assignedAt: string;
  dueAt: string;
  status: "pending" | "submitted" | "graded" | "late";
  maxScore: number;
  score?: number;
  questions: HomeworkQuestion[];
  answers?: Record<string, string>;
  submittedAt?: string;
  feedback?: string;
  corrections?: { questionId: string; comment: string }[];
};

export type ChapterProgress = {
  chapter: string;
  mastery: number;
  accuracy: number;
  sessions: number;
  lastPracticed: string;
};

export type TestScore = {
  id: string;
  name: string;
  date: string;
  score: number;
  max: number;
  chapters: string[];
};

export type MonthlyReport = {
  month: string;
  attendance: number;
  averageScore: number;
  summary: string;
  teacherNote: string;
};

export type Message = {
  id: string;
  threadId: string;
  from: "student" | "teacher";
  text: string;
  at: string;
  read: boolean;
};

export type ScheduleSlot = {
  id: string;
  /** Student this weekly slot belongs to. Legacy rows are backfilled to the demo student. */
  studentId?: string;
  day: string;
  start: string;
  end: string;
  kind: "class" | "available" | "blocked";
  label?: string;
};

export type NotificationKind =
  | "homework"
  | "class"
  | "test"
  | "message"
  | "reschedule"
  | "attendance"
  | "doubt"
  | "resource";

export type Notification = {
  id: string;
  userId: string;
  kind: NotificationKind;
  title: string;
  body?: string;
  at: string;
  read: boolean;
  href?: string;
};

export type NotificationPrefs = {
  userId: string;
  homework: boolean;
  classReminders: boolean;
  testResults: boolean;
  messages: boolean;
  reschedule: boolean;
  attendance: boolean;
  doubts: boolean;
  email: boolean;
  whatsapp: boolean;
};

/* ------------------------------------------------------------------ tests */

export type QuestionType = "mcq" | "short" | "descriptive";

export type TestQuestion = {
  id: string;
  type: QuestionType;
  prompt: string;
  options?: string[];
  /** Index of the correct option for MCQ questions. */
  correct?: number;
  marks: number;
  modelAnswer?: string;
  chapter: string;
  topic?: string;
};

export type TestPaper = {
  id: string;
  title: string;
  kind: "chapter" | "mock";
  chapter?: string;
  description: string;
  durationMins: number;
  questions: TestQuestion[];
  /** Seeded class benchmark used in the result analysis. */
  classAverage: number;
  published: boolean;
  /** Teacher user id that authored the paper; "system" for seeded papers. */
  createdBy?: string;
  /** Student user ids this paper is assigned to. */
  assignedTo?: string[];
  /** Assignment window (ISO). Empty means always open. */
  opensAt?: string;
  dueAt?: string;
  /** Defaults to unlimited when omitted. */
  maxAttempts?: number;
};

export type TestAttempt = {
  id: string;
  testId: string;
  studentId: string;
  startedAt: string;
  submittedAt?: string;
  answers: Record<string, string>;
  /** Marks awarded by the teacher for written questions. */
  questionMarks?: Record<string, number>;
  status: "in_progress" | "submitted" | "graded";
  feedback?: string;
  gradedAt?: string;
};

/* ----------------------------------------------------------------- doubts */

export type DoubtReply = {
  id: string;
  from: "teacher" | "student" | "ai";
  text: string;
  imageUrl?: string;
  at: string;
};

export type Doubt = {
  id: string;
  studentId: string;
  chapter: string;
  topic: string;
  text: string;
  imageUrl?: string;
  status: "open" | "answered" | "resolved";
  createdAt: string;
  aiExplanation?: string;
  replies: DoubtReply[];
};

/* ---------------------------------------------------------------- library */

export type ResourceKind = "formula" | "notes" | "questions" | "worksheet" | "pdf";

export type Resource = {
  id: string;
  title: string;
  kind: ResourceKind;
  /** Class/grade this resource belongs to. Omit for an all-class resource. */
  grade?: number;
  chapter: string;
  description: string;
  /** Plain-text body rendered in the reader (and downloadable as .txt). */
  content?: string;
  /** An uploaded file served from /app/api/uploads. */
  fileUrl?: string;
  fileName?: string;
  sizeLabel?: string;
  uploadedBy: string;
  uploadedById?: string;
  uploadedAt: string;
  bookmarkedBy: string[];
};

export type DB = {
  users: User[];
  teachers: Teacher[];
  classes: ClassSession[];
  recordings: Recording[];
  homework: Homework[];
  progress: Record<string, ChapterProgress[]>;
  tests: Record<string, TestScore[]>;
  reports: Record<string, MonthlyReport[]>;
  messages: Message[];
  schedule: ScheduleSlot[];
  notifications: Notification[];
  prefs: NotificationPrefs[];
  papers: TestPaper[];
  attempts: TestAttempt[];
  doubts: Doubt[];
  resources: Resource[];
  attendance: Record<string, { present: number; total: number }>;
  authTokens: AuthToken[];
};

export const STUDENT_ID = "stu_aarav";
export const TEACHER_USER_ID = "usr_priya";
export const TEACHER_ID = "tch_priya";
export const THREAD_ID = "thr_stu_aarav_usr_priya";

/** Canonical direct-message thread between one student and one teacher user. */
export function threadIdFor(studentId: string, teacherUserId: string) {
  return `thr_${studentId}_${teacherUserId}`;
}

export function parseThreadId(threadId: string): { studentId: string; teacherUserId: string } | null {
  if (!threadId.startsWith("thr_")) return null;
  const rest = threadId.slice(4);
  const marker = rest.indexOf("_usr_");
  if (marker === -1) return null;
  return {
    studentId: rest.slice(0, marker),
    teacherUserId: `usr_${rest.slice(marker + 5)}`,
  };
}
