"use server";

import { revalidatePath } from "next/cache";
import {
  insertShot,
  selectShotsForRound,
  selectShot,
  updateShot as updateShotRow,
  deleteShot as deleteShotRow,
} from "@/lib/db/shots";
import { selectRound } from "@/lib/db/rounds";
import type { Shot, ShotType } from "@/lib/types";

const VALID_SHOT_TYPES: ShotType[] = ["T", "F", "R", "X"];

// Shared between addShot and updateShot -- same field-level rules, just
// called from two different existence checks (round exists vs shot exists).
function validateShotFields(input: {
  hole: number;
  shotType: ShotType;
  lateralOffset: number;
  longOffset: number;
}) {
  if (!Number.isInteger(input.hole) || input.hole < 1 || input.hole > 18) {
    throw new Error("hole must be an integer between 1 and 18");
  }
  if (!VALID_SHOT_TYPES.includes(input.shotType)) {
    throw new Error(`shotType must be one of ${VALID_SHOT_TYPES.join(", ")}`);
  }
  if (!Number.isFinite(input.lateralOffset) || !Number.isFinite(input.longOffset)) {
    throw new Error("lateralOffset and longOffset must be finite numbers");
  }
}

export async function addShot(input: {
  roundId: number;
  hole: number;
  shotType: ShotType;
  lateralOffset: number;
  longOffset: number;
  club?: string | null;
  notes?: string | null;
}): Promise<{ id: number }> {
  if (!selectRound(input.roundId)) {
    throw new Error(`round ${input.roundId} does not exist`);
  }
  validateShotFields(input);

  const id = insertShot(input);
  revalidatePath(`/rounds/${input.roundId}`);
  return { id };
}

export async function listShotsForRound(roundId: number): Promise<Shot[]> {
  return selectShotsForRound(roundId);
}

export async function updateShot(input: {
  id: number;
  roundId: number;
  hole: number;
  shotType: ShotType;
  lateralOffset: number;
  longOffset: number;
  club?: string | null;
  notes?: string | null;
}): Promise<{ id: number }> {
  // Defense-in-depth: the UI never lets you edit a shot outside the round
  // you're viewing, but this catches any stale-state bug (a leaked key, a
  // wrong id) before it silently mutates the wrong row.
  const existing = selectShot(input.id);
  if (!existing || existing.roundId !== input.roundId) {
    throw new Error(`shot ${input.id} does not exist in round ${input.roundId}`);
  }
  validateShotFields(input);

  const changed = updateShotRow(input);
  if (!changed) {
    throw new Error(`failed to update shot ${input.id}`);
  }
  revalidatePath(`/rounds/${input.roundId}`);
  return { id: input.id };
}

export async function deleteShot(input: {
  id: number;
  roundId: number;
}): Promise<{ id: number }> {
  const existing = selectShot(input.id);
  if (!existing || existing.roundId !== input.roundId) {
    throw new Error(`shot ${input.id} does not exist in round ${input.roundId}`);
  }

  const changed = deleteShotRow(input.id);
  if (!changed) {
    throw new Error(`failed to delete shot ${input.id}`);
  }
  revalidatePath(`/rounds/${input.roundId}`);
  return { id: input.id };
}
