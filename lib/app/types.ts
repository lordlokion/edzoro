export type Role = "student" | "teacher";

export type User = {
  id: string;
  role: Role;
  name: string;
  email: string;
  passwordHash: string;
  grade?: number;
  teacherId?: string;
  avatarTone: string;
  joined: string;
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
  status: "upcoming" | "completed" | "missed" | "rescheduled";
  joinUrl: string;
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
  day: string;
  start: string;
  end: string;
  kind: "class" | "available" | "blocked";
  label?: string;
};

export type Notification = {
  id: string;
  userId: string;
  text: string;
  at: string;
  read: boolean;
  href?: string;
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
  attendance: Record<string, { present: number; total: number }>;
};

export const STUDENT_ID = "stu_aarav";
export const TEACHER_USER_ID = "usr_priya";
export const TEACHER_ID = "tch_priya";
export const THREAD_ID = "thr_aarav_priya";
