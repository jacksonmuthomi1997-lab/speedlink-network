import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

const dbPath =
  process.env.DATABASE_PATH ?? resolve(__dirname, "../../data/speedlink.db");

mkdirSync(dirname(dbPath), { recursive: true });

export const db = new Database(dbPath);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

export function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS plans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      speed_mbps INTEGER NOT NULL,
      price_usd REAL NOT NULL,
      active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS subscribers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      plan_id INTEGER NOT NULL REFERENCES plans(id),
      status TEXT NOT NULL DEFAULT 'active',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

export function seedIfEmpty() {
  const planCount = db.prepare("SELECT COUNT(*) AS n FROM plans").get().n;
  if (planCount === 0) {
    const insertPlan = db.prepare(
      "INSERT INTO plans (name, speed_mbps, price_usd, active) VALUES (?, ?, ?, 1)"
    );
    const plans = [
      ["Fiber Starter", 100, 29.99],
      ["Fiber Pro", 500, 49.99],
      ["Fiber Gigabit", 1000, 79.99],
    ];
    const insertMany = db.transaction((rows) => {
      for (const row of rows) insertPlan.run(...row);
    });
    insertMany(plans);
  }

  const subCount = db.prepare("SELECT COUNT(*) AS n FROM subscribers").get().n;
  if (subCount === 0) {
    const proPlan = db.prepare("SELECT id FROM plans WHERE name = ?").get(
      "Fiber Pro"
    );
    const starterPlan = db
      .prepare("SELECT id FROM plans WHERE name = ?")
      .get("Fiber Starter");
    const insertSub = db.prepare(
      "INSERT INTO subscribers (name, email, plan_id, status) VALUES (?, ?, ?, ?)"
    );
    insertSub.run("Amina Otieno", "amina@example.com", proPlan.id, "active");
    insertSub.run("Brian Kamau", "brian@example.com", starterPlan.id, "active");
  }
}
