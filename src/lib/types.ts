export type ShotType = "T" | "F" | "R" | "X";

export interface Round {
  id: number;
  courseName: string;
  playedOn: string; // ISO date string, 'YYYY-MM-DD'
}

export interface Shot {
  id: number;
  roundId: number;
  hole: number; // 1-18
  shotType: ShotType;
  lateralOffset: number; // yards, signed, + = right of target line
  longOffset: number; // yards, signed, + = long of the reference line
  club: string | null;
  notes: string | null;
}
