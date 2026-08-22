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
import { addShot, updateShot, deleteShot } from "@/lib/actions/shots";
import type { Shot, ShotType } from "@/lib/types";

const SHOT_TYPES: ShotType[] = ["T", "F", "R", "X"];

export type ShotPanelMode =
  | { type: "create"; lateral: number; long: number }
  | { type: "edit"; shot: Shot };

interface ShotEntryPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  roundId: number;
  mode: ShotPanelMode;
  onSaved: () => void;
  onDeleted: () => void;
}

// Local form state resets cleanly across opens because the caller
// (round-tracker) mounts a fresh instance of this whole component per
// open, keyed on a monotonic id -- NOT on lateral/long or the shot's own
// id alone, since re-opening on the exact same spot/shot would otherwise
// produce an identical key and stale state could leak into the new open.
// See round-tracker.tsx's `activePanel.seq`.
export function ShotEntryPanel(props: ShotEntryPanelProps) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent>
        <ShotEntryForm {...props} />
      </DialogContent>
    </Dialog>
  );
}

function ShotEntryForm({ roundId, mode, onSaved, onDeleted }: ShotEntryPanelProps) {
  const [hole, setHole] = useState(mode.type === "edit" ? String(mode.shot.hole) : "");
  const [shotType, setShotType] = useState<ShotType | null>(
    mode.type === "edit" ? mode.shot.shotType : null
  );
  const [lateralInput, setLateralInput] = useState(
    String(mode.type === "edit" ? mode.shot.lateralOffset : mode.lateral)
  );
  const [longInput, setLongInput] = useState(
    String(mode.type === "edit" ? mode.shot.longOffset : mode.long)
  );
  const [error, setError] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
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

  // Any field edit disarms a pending delete confirmation, so "Confirm
  // Delete" doesn't linger armed if the user goes back to editing values.
  function disarmDelete() {
    if (confirmingDelete) setConfirmingDelete(false);
  }

  function handleConfirm() {
    if (!canConfirm || !shotType) return;
    setError(null);
    // Clicking Save/Confirm always means "not deleting" -- without this, a
    // stale confirmingDelete=true (armed, then the user changed their mind
    // and clicked Save instead) would make the Delete button mislabel
    // itself "Deleting…" while this save transition is actually in flight,
    // since both buttons share the same `pending` flag.
    setConfirmingDelete(false);
    startTransition(async () => {
      try {
        if (mode.type === "create") {
          await addShot({
            roundId,
            hole: holeValue,
            shotType,
            lateralOffset: lateralValue,
            longOffset: longValue,
          });
        } else {
          await updateShot({
            id: mode.shot.id,
            roundId,
            hole: holeValue,
            shotType,
            lateralOffset: lateralValue,
            longOffset: longValue,
            // Not exposed in this form -- pass through unchanged rather
            // than dropping them (omitting would default to null).
            club: mode.shot.club,
            notes: mode.shot.notes,
          });
        }
        onSaved();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to save shot");
      }
    });
  }

  function handleDeleteClick() {
    if (mode.type !== "edit") return;
    if (!confirmingDelete) {
      setConfirmingDelete(true);
      return;
    }
    setError(null);
    startTransition(async () => {
      try {
        await deleteShot({ id: mode.shot.id, roundId });
        onDeleted();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to delete shot");
        setConfirmingDelete(false);
      }
    });
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>{mode.type === "edit" ? "Edit shot" : "Log shot"}</DialogTitle>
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
          onChange={(e) => {
            setHole(e.target.value);
            disarmDelete();
          }}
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
            onClick={() => {
              setShotType(t);
              disarmDelete();
            }}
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
            onChange={(e) => {
              setLateralInput(e.target.value);
              disarmDelete();
            }}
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
            onChange={(e) => {
              setLongInput(e.target.value);
              disarmDelete();
            }}
          />
        </div>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <DialogFooter className="sm:justify-between">
        {mode.type === "edit" ? (
          <Button
            type="button"
            variant="destructive"
            disabled={pending}
            onClick={handleDeleteClick}
          >
            {pending && confirmingDelete
              ? "Deleting…"
              : confirmingDelete
                ? "Confirm Delete"
                : "Delete"}
          </Button>
        ) : (
          <span />
        )}
        <div className="flex flex-col-reverse gap-2 sm:flex-row">
          <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          <Button disabled={!canConfirm || pending} onClick={handleConfirm}>
            {pending && !confirmingDelete
              ? "Saving…"
              : mode.type === "edit"
                ? "Save"
                : "Confirm"}
          </Button>
        </div>
      </DialogFooter>
    </>
  );
}
