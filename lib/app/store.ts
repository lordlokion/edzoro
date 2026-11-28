import { promises as fs } from "fs";
import path from "path";
import { seed } from "@/lib/app/seed";
import type { DB } from "@/lib/app/types";

const DATA_DIR = process.env.EDZORO_DATA_DIR || path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "edzoro-app.json");

let cache: DB | null = null;

async function persist(db: DB) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = `${DB_FILE}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(db, null, 2), "utf8");
  await fs.rename(tmp, DB_FILE);
}

/** Loads the app database, seeding a realistic demo cohort on first run. */
export async function getDb(): Promise<DB> {
  if (cache) return cache;
  try {
    const raw = await fs.readFile(DB_FILE, "utf8");
    cache = JSON.parse(raw) as DB;
  } catch {
    cache = seed();
    await persist(cache);
  }
  return cache;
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
