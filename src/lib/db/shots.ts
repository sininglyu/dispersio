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

export function selectShot(id: number): Shot | null {
  const row = db.prepare(`SELECT * FROM shots WHERE id = ?`).get(id) as
    | ShotRow
    | undefined;
  return row ? toShot(row) : null;
}

// This layer stays purely mechanical (no validation, mirroring insertShot)
// -- returns whether a row was actually affected rather than throwing, so
// the action layer decides how a not-found id should surface.
export function updateShot(input: {
  id: number;
  hole: number;
  shotType: ShotType;
  lateralOffset: number;
  longOffset: number;
  club?: string | null;
  notes?: string | null;
}): boolean {
  const result = db
    .prepare(
      `UPDATE shots
       SET hole = @hole, shot_type = @shotType,
           lateral_offset = @lateralOffset, long_offset = @longOffset,
           club = @club, notes = @notes
       WHERE id = @id`
    )
    .run({
      id: input.id,
      hole: input.hole,
      shotType: input.shotType,
      lateralOffset: input.lateralOffset,
      longOffset: input.longOffset,
      club: input.club ?? null,
      notes: input.notes ?? null,
    });
  return result.changes > 0;
}

export function deleteShot(id: number): boolean {
  const result = db.prepare(`DELETE FROM shots WHERE id = ?`).run(id);
  return result.changes > 0;
}
