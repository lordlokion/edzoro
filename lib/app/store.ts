import { promises as fs } from "fs";
import path from "path";
import { seed } from "@/lib/app/seed";
import type { DB, NotificationKind } from "@/lib/app/types";

const DATA_DIR = process.env.EDZORO_DATA_DIR || path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "edzoro-app.json");

let cache: DB | null = null;
let loading: Promise<DB> | null = null;

async function persist(db: DB) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = `${DB_FILE}.${process.pid}.${Math.random().toString(36).slice(2, 8)}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(db, null, 2), "utf8");
  await fs.rename(tmp, DB_FILE);
}

/** Loads the app database, seeding a realistic demo cohort on first run. */
export async function getDb(): Promise<DB> {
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

  if (!Array.isArray(db.papers)) db.papers = defaults().papers;
  if (!Array.isArray(db.attempts)) db.attempts = defaults().attempts;
  if (!Array.isArray(db.doubts)) db.doubts = defaults().doubts;
  if (!Array.isArray(db.resources)) db.resources = defaults().resources;
  if (!Array.isArray(db.prefs)) db.prefs = defaults().prefs;
  if (!Array.isArray(db.notifications)) db.notifications = [];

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
  const db = await getDb();
  const result = await fn(db);
  await persist(db);
  return result;
}

/** For local resets: removes the stored file so the next read reseeds. */
export async function resetDb() {
  cache = null;
  await fs.rm(DB_FILE, { force: true });
}
