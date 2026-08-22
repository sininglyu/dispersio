import { db } from "@/lib/db";
import type { Round } from "@/lib/types";

interface RoundRow {
  id: number;
  course_name: string;
  played_on: string;
}

function toRound(row: RoundRow): Round {
  return {
    id: row.id,
    courseName: row.course_name,
    playedOn: row.played_on,
  };
}

export function insertRound(input: {
  courseName: string;
  playedOn: string;
}): number {
  const result = db
    .prepare(
      `INSERT INTO rounds (course_name, played_on) VALUES (@courseName, @playedOn)`
    )
    .run(input);
  return Number(result.lastInsertRowid);
}

export function selectRounds(): Round[] {
  const rows = db
    .prepare(`SELECT * FROM rounds ORDER BY played_on DESC, id DESC`)
    .all() as RoundRow[];
  return rows.map(toRound);
}

export function selectRound(id: number): Round | null {
  const row = db
    .prepare(`SELECT * FROM rounds WHERE id = ?`)
    .get(id) as RoundRow | undefined;
  return row ? toRound(row) : null;
}
