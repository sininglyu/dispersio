"use client";

import { useRef, useState } from "react";
import { DispersionChart } from "@/components/dispersion-chart";
import { ShotEntryPanel } from "@/components/shot-entry-panel";
import { ShotList } from "@/components/shot-list";
import type { Shot } from "@/lib/types";

type ActivePanel =
  | { type: "create"; seq: number; lateral: number; long: number }
  | { type: "edit"; seq: number; shot: Shot };

interface RoundTrackerProps {
  roundId: number;
  shots: Shot[];
}

// One single always-visible chart -- no per-hole navigation/stepper.
// Every click lands on the same chart, layering all 18 holes' shots onto
// one picture (matching the reference dispersion-chart image); the hole
// number is just typed into the entry panel per shot.
export function RoundTracker({ roundId, shots }: RoundTrackerProps) {
  const [activePanel, setActivePanel] = useState<ActivePanel | null>(null);
  const [open, setOpen] = useState(false);
  const seqRef = useRef(0);

  function handlePlace(lateral: number, long: number) {
    seqRef.current += 1;
    setActivePanel({ type: "create", seq: seqRef.current, lateral, long });
    setOpen(true);
  }

  function handleSelectShot(shot: Shot) {
    seqRef.current += 1;
    setActivePanel({ type: "edit", seq: seqRef.current, shot });
    setOpen(true);
  }

  return (
    <div className="grid gap-4">
      <DispersionChart shots={shots} onPlace={handlePlace} onSelectShot={handleSelectShot} />

      {activePanel && (
        // Keyed on the monotonic seq (not lateral/long or the shot's own
        // id) so re-opening on the same spot/shot still mounts a fresh
        // instance -- see shot-entry-panel.tsx for why that matters.
        <ShotEntryPanel
          key={activePanel.seq}
          open={open}
          onOpenChange={setOpen}
          roundId={roundId}
          mode={
            activePanel.type === "create"
              ? { type: "create", lateral: activePanel.lateral, long: activePanel.long }
              : { type: "edit", shot: activePanel.shot }
          }
          // addShot/updateShot/deleteShot already revalidatePath this
          // route, and Next includes the re-rendered RSC payload in the
          // same action response -- no router.refresh() needed, `shots`
          // flows down fresh via props.
          onSaved={() => setOpen(false)}
          onDeleted={() => setOpen(false)}
        />
      )}

      <ShotList shots={shots} onSelectShot={handleSelectShot} />
    </div>
  );
}
