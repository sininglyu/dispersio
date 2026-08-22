"use server";

import { revalidatePath } from "next/cache";
import { insertShot, selectShotsForRound } from "@/lib/db/shots";
import { selectRound } from "@/lib/db/rounds";
import type { Shot, ShotType } from "@/lib/types";

const VALID_SHOT_TYPES: ShotType[] = ["T", "F", "R", "X"];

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
  if (!Number.isInteger(input.hole) || input.hole < 1 || input.hole > 18) {
    throw new Error("hole must be an integer between 1 and 18");
  }
  if (!VALID_SHOT_TYPES.includes(input.shotType)) {
    throw new Error(`shotType must be one of ${VALID_SHOT_TYPES.join(", ")}`);
  }
  if (!Number.isFinite(input.lateralOffset) || !Number.isFinite(input.longOffset)) {
    throw new Error("lateralOffset and longOffset must be finite numbers");
  }

  const id = insertShot(input);
  revalidatePath(`/rounds/${input.roundId}`);
  return { id };
}

export async function listShotsForRound(roundId: number): Promise<Shot[]> {
  return selectShotsForRound(roundId);
}
