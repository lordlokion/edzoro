import { promises as fs } from "fs";
import path from "path";
import { seed } from "@/lib/app/seed";
import { initState, postgresEnabled, readState, writeState, withStateLock } from "@/lib/app/db";
import type { DB, NotificationKind, Teacher } from "@/lib/app/types";
import { STUDENT_ID, TEACHER_ID, TEACHER_USER_ID } from "@/lib/app/types";

const DATA_DIR = process.env.EDZORO_DATA_DIR || path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "edzoro-app.json");

let cache: DB | null = null;
let loading: Promise<DB> | null = null;
let writeQueue: Promise<unknown> = Promise.resolve();

async function persist(db: DB) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = `${DB_FILE}.${process.pid}.${Math.random().toString(36).slice(2, 8)}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(db, null, 2), "utf8");
  await fs.rename(tmp, DB_FILE);
}

/** Loads the app database, seeding a realistic demo cohort on first run. */
export async function getDb(): Promise<DB> {
  if (postgresEnabled()) {
    const raw = await readState();
    if (raw) return migrate(raw as DB);
    const stored = await initState(seed());
    return migrate(stored as DB);
  }

  if (cache) return cache;
  if (loading) return loading;

  loading = (async () => {
    try {
      const raw = await fs.readFile(DB_FILE, "utf8");
      cache = migrate(JSON.parse(raw) as DB);
    } catch {
      cache = seed();
      await persist(cache);
    }
    return cache;
  })();

  try {
    return await loading;
  } finally {
    loading = null;
  }
}

/**
 * Backfills collections added after a volume was first created, so a running
 * deployment upgrades in place instead of crashing on missing keys.
 */
function migrate(db: DB): DB {
  let base: DB | null = null;
  const defaults = () => (base ??= seed());

  if (!Array.isArray(db.users)) db.users = defaults().users;
  if (!Array.isArray(db.teachers)) db.teachers = defaults().teachers;
  if (!Array.isArray(db.classes)) db.classes = defaults().classes;
  if (!Array.isArray(db.recordings)) db.recordings = defaults().recordings;
  if (!Array.isArray(db.homework)) db.homework = defaults().homework;
  if (!db.progress || typeof db.progress !== "object") db.progress = defaults().progress;
  if (!db.tests || typeof db.tests !== "object") db.tests = defaults().tests;
  if (!db.reports || typeof db.reports !== "object") db.reports = defaults().reports;
  if (!Array.isArray(db.messages)) db.messages = defaults().messages;
  if (!Array.isArray(db.schedule)) db.schedule = defaults().schedule;
  if (!Array.isArray(db.notifications)) db.notifications = [];
  if (!Array.isArray(db.prefs)) db.prefs = defaults().prefs;
  if (!Array.isArray(db.papers)) db.papers = defaults().papers;
  if (!Array.isArray(db.attempts)) db.attempts = defaults().attempts;
  if (!Array.isArray(db.doubts)) db.doubts = defaults().doubts;
  if (!Array.isArray(db.resources)) db.resources = defaults().resources;
  if (!db.attendance || typeof db.attendance !== "object") db.attendance = defaults().attendance;

  // Weekly schedules are per student. Rows from the old shared demo week belong
  // to the seeded student; every other student stays empty until an admin
  // assigns their plan.
  db.schedule = db.schedule.map((slot) =>
    slot.studentId ? slot : { ...slot, studentId: STUDENT_ID },
  );

  // Resources are class-based now. Legacy rows were the Grade 7 demo library,
  // so keep them in Grade 7 instead of showing them to every class.
  const teacherIdByName = new Map(
    db.users.filter((u) => u.role === "teacher").map((u) => [u.name, u.id]),
  );
  db.resources = db.resources.map((resource) => ({
    ...resource,
    grade: resource.grade ?? 7,
    uploadedById: resource.uploadedById ?? teacherIdByName.get(resource.uploadedBy),
  }));

  // Schema upgrade: accounts created before email verification existed are
  // treated as already verified. New signups after this point stay unverified.
  if (!Array.isArray(db.authTokens)) {
    db.authTokens = [];
    db.users = db.users.map((u) => ({
      ...u,
      emailVerifiedAt: u.emailVerifiedAt ?? u.joined,
      sessionVersion: u.sessionVersion ?? 0,
    }));
  }

  // Every account created before roles/status existed is an active account.
  db.users = db.users.map((u) => ({ ...u, status: u.status ?? "active" }));

  // Add the admin account to volumes created before the admin console shipped.
  if (!db.users.some((u) => u.role === "admin")) {
    const admin = defaults().users.find((u) => u.role === "admin");
    if (admin) db.users.push(admin);
  }

  // Teacher accounts always need a public profile.
  for (const user of db.users.filter((u) => u.role === "teacher")) {
    if (!db.teachers.some((t) => t.userId === user.id)) {
      const profile: Teacher = {
        id: `tch_${user.id}`,
        userId: user.id,
        name: user.name,
        headline: "Mathematics mentor",
        bio: "Edzoro mathematics mentor.",
        rating: 5,
        reviews: 0,
        years: 1,
        specialties: ["Mathematics"],
        availability: [],
      };
      db.teachers.push(profile);
    }
  }

  // Keep the seeded demo student linked to the seeded mentor.
  const demoStudent = db.users.find((u) => u.id === STUDENT_ID);
  if (demoStudent && !demoStudent.teacherId) demoStudent.teacherId = TEACHER_ID;

  // Papers authored before assignments existed belong to the demo cohort.
  db.papers = db.papers.map((p) => ({
    ...p,
    createdBy: p.createdBy ?? TEACHER_USER_ID,
    assignedTo: p.assignedTo ?? [STUDENT_ID],
    maxAttempts: p.maxAttempts ?? 3,
  }));

  db.classes = db.classes.map((c) => ({
    ...c,
    createdBy: c.createdBy ?? TEACHER_USER_ID,
  }));

  // Thread ids now include the student and teacher user ids.
  db.messages = db.messages.map((m) =>
    m.threadId === "thr_aarav_priya" ? { ...m, threadId: "thr_stu_aarav_usr_priya" } : m,
  );

  db.notifications = db.notifications.map((n) => {
    if (n.title) return n;
    const legacy = n as unknown as { text?: string; href?: string };
    return {
      ...n,
      kind: kindFromHref(legacy.href),
      title: legacy.text ?? "Edzoro update",
    };
  });

  return db;
}

function kindFromHref(href?: string): NotificationKind {
  if (!href) return "homework";
  if (href.includes("/classes") || href.includes("/recordings")) return "class";
  if (href.includes("/tests")) return "test";
  if (href.includes("/messages")) return "message";
  if (href.includes("/doubts")) return "doubt";
  if (href.includes("/library")) return "resource";
  if (href.includes("/progress")) return "attendance";
  return "homework";
}

/** Mutates the database and writes it back atomically. */
export async function updateDb<T>(fn: (db: DB) => T | Promise<T>): Promise<T> {
  if (postgresEnabled()) {
    return withStateLock(async (raw) => {
      const db = raw ? migrate(raw as DB) : seed();
      const result = await fn(db);
      return { state: db, result };
    });
  }

  const run = writeQueue.then(async () => {
    const db = await getDb();
    const result = await fn(db);
    await persist(db);
    return result;
  });
  writeQueue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

/** For local resets: removes the stored document so the next read reseeds. */
export async function resetDb() {
  cache = null;
  if (postgresEnabled()) {
    await writeState(seed());
    return;
  }
  await fs.rm(DB_FILE, { force: true });
}
