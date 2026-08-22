"use client";

import { useState, useTransition } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addShot } from "@/lib/actions/shots";
import type { ShotType } from "@/lib/types";

const SHOT_TYPES: ShotType[] = ["T", "F", "R", "X"];

interface ShotEntryPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  roundId: number;
  lateral: number;
  long: number;
  onSaved: () => void;
}

// Local form state (hole, shotType, edited yardage) resets cleanly across
// clicks because the caller (round-tracker) mounts a fresh instance of
// this whole component per click, keyed on a monotonic click id -- NOT on
// the lateral/long coordinates, since clicking the exact same spot twice
// would otherwise produce an identical key and the previous hole/shotType
// could leak into the new entry. See round-tracker.tsx's `pendingClick.seq`.
export function ShotEntryPanel(props: ShotEntryPanelProps) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent>
        <ShotEntryForm {...props} />
      </DialogContent>
    </Dialog>
  );
}

function ShotEntryForm({
  roundId,
  lateral,
  long,
  onSaved,
}: ShotEntryPanelProps) {
  const [hole, setHole] = useState("");
  const [shotType, setShotType] = useState<ShotType | null>(null);
  const [lateralInput, setLateralInput] = useState(String(lateral));
  const [longInput, setLongInput] = useState(String(long));
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const holeValue = Number(hole);
  const lateralValue = Number(lateralInput);
  const longValue = Number(longInput);
  const canConfirm =
    shotType !== null &&
    Number.isInteger(holeValue) &&
    holeValue >= 1 &&
    holeValue <= 18 &&
    Number.isFinite(lateralValue) &&
    Number.isFinite(longValue);

  function handleConfirm() {
    if (!canConfirm || !shotType) return;
    setError(null);
    startTransition(async () => {
      try {
        await addShot({
          roundId,
          hole: holeValue,
          shotType,
          lateralOffset: lateralValue,
          longOffset: longValue,
        });
        onSaved();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to save shot");
      }
    });
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>Log shot</DialogTitle>
      </DialogHeader>

      <div className="grid gap-1">
        <Label htmlFor="hole">Hole</Label>
        <Input
          id="hole"
          type="number"
          min={1}
          max={18}
          step={1}
          inputMode="numeric"
          value={hole}
          onChange={(e) => setHole(e.target.value)}
          autoFocus
        />
      </div>

      <div className="grid grid-cols-4 gap-2 py-2">
        {SHOT_TYPES.map((t) => (
          <Button
            key={t}
            type="button"
            variant={shotType === t ? "default" : "outline"}
            className="h-14 text-lg font-semibold"
            onClick={() => setShotType(t)}
          >
            {t}
          </Button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="grid gap-1">
          <Label htmlFor="lateral">Lateral (yd, + right)</Label>
          <Input
            id="lateral"
            type="number"
            step="0.5"
            inputMode="decimal"
            value={lateralInput}
            onChange={(e) => setLateralInput(e.target.value)}
          />
        </div>
        <div className="grid gap-1">
          <Label htmlFor="long">Long (yd, + long)</Label>
          <Input
            id="long"
            type="number"
            step="0.5"
            inputMode="decimal"
            value={longInput}
            onChange={(e) => setLongInput(e.target.value)}
          />
        </div>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <DialogFooter>
        <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
        <Button disabled={!canConfirm || pending} onClick={handleConfirm}>
          {pending ? "Saving…" : "Confirm"}
        </Button>
      </DialogFooter>
    </>
  );
}
