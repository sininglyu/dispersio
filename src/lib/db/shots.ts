import { db } from "@/lib/db";
import type { Shot, ShotType } from "@/lib/types";

interface ShotRow {
  id: number;
  round_id: number;
  hole: number;
  shot_type: ShotType;
  lateral_offset: number;
  long_offset: number;
  club: string | null;
  notes: string | null;
}

function toShot(row: ShotRow): Shot {
  return {
    id: row.id,
    roundId: row.round_id,
    hole: row.hole,
    shotType: row.shot_type,
    lateralOffset: row.lateral_offset,
    longOffset: row.long_offset,
    club: row.club,
    notes: row.notes,
  };
}

export function insertShot(input: {
  roundId: number;
  hole: number;
  shotType: ShotType;
  lateralOffset: number;
  longOffset: number;
  club?: string | null;
  notes?: string | null;
}): number {
  const result = db
    .prepare(
      `INSERT INTO shots (round_id, hole, shot_type, lateral_offset, long_offset, club, notes)
       VALUES (@roundId, @hole, @shotType, @lateralOffset, @longOffset, @club, @notes)`
    )
    .run({
      roundId: input.roundId,
      hole: input.hole,
      shotType: input.shotType,
      lateralOffset: input.lateralOffset,
      longOffset: input.longOffset,
      club: input.club ?? null,
      notes: input.notes ?? null,
    });
  return Number(result.lastInsertRowid);
}

export function selectShotsForRound(roundId: number): Shot[] {
  const rows = db
    .prepare(`SELECT * FROM shots WHERE round_id = ? ORDER BY hole, id`)
    .all(roundId) as ShotRow[];
  return rows.map(toShot);
}
