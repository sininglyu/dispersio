"use server";

import { revalidatePath } from "next/cache";
import { insertRound, selectRound, selectRounds } from "@/lib/db/rounds";
import type { Round } from "@/lib/types";

export async function createRound(input: {
  courseName: string;
  playedOn: string;
}): Promise<{ id: number }> {
  const courseName = input.courseName.trim();
  if (!courseName) {
    throw new Error("courseName is required");
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.playedOn)) {
    throw new Error("playedOn must be an ISO date string (YYYY-MM-DD)");
  }

  const id = insertRound({ courseName, playedOn: input.playedOn });
  revalidatePath("/rounds");
  return { id };
}

export async function listRounds(): Promise<Round[]> {
  return selectRounds();
}

export async function getRound(roundId: number): Promise<Round | null> {
  return selectRound(roundId);
}
