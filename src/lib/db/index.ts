import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS rounds (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  course_name TEXT NOT NULL,
  played_on TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS shots (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  round_id INTEGER NOT NULL REFERENCES rounds(id) ON DELETE CASCADE,
  hole INTEGER NOT NULL CHECK (hole BETWEEN 1 AND 18),
  shot_type TEXT NOT NULL CHECK (shot_type IN ('T','F','R','X')),
  lateral_offset REAL NOT NULL,
  long_offset REAL NOT NULL,
  club TEXT,
  notes TEXT
);

CREATE INDEX IF NOT EXISTS idx_shots_round_id ON shots(round_id);
`;

declare global {
  // eslint-disable-next-line no-var
  var __dispersioDb: Database.Database | undefined;
}

function createConnection(): Database.Database {
  const dbPath = path.join(process.cwd(), "data", "dispersio.db");
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });

  const db = new Database(dbPath);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.exec(SCHEMA_SQL);
  return db;
}

// Stash the connection on globalThis in dev so Next.js's module hot-reload
// doesn't open a new better-sqlite3 handle on every fast-refresh pass.
export const db: Database.Database =
  process.env.NODE_ENV === "production"
    ? createConnection()
    : (globalThis.__dispersioDb ??= createConnection());
