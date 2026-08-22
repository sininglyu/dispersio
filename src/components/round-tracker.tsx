"use client";

import { useRef, useState } from "react";
import { DispersionChart } from "@/components/dispersion-chart";
import { ShotEntryPanel } from "@/components/shot-entry-panel";
import { ShotList } from "@/components/shot-list";
import type { Shot } from "@/lib/types";

interface PendingClick {
  seq: number;
  lateral: number;
  long: number;
}

interface RoundTrackerProps {
  roundId: number;
  shots: Shot[];
}

// One single always-visible chart -- no per-hole navigation/stepper.
// Every click lands on the same chart, layering all 18 holes' shots onto
// one picture (matching the reference dispersion-chart image); the hole
// number is just typed into the entry panel per shot.
export function RoundTracker({ roundId, shots }: RoundTrackerProps) {
  const [pendingClick, setPendingClick] = useState<PendingClick | null>(null);
  const [open, setOpen] = useState(false);
  const seqRef = useRef(0);

  function handlePlace(lateral: number, long: number) {
    seqRef.current += 1;
    setPendingClick({ seq: seqRef.current, lateral, long });
    setOpen(true);
  }

  return (
    <div className="grid gap-4">
      <DispersionChart shots={shots} onPlace={handlePlace} />

      {pendingClick && (
        // Keyed on the monotonic seq (not lateral/long) so clicking the
        // same spot twice still mounts a fresh instance -- see
        // shot-entry-panel.tsx for why coordinates alone aren't safe here.
        <ShotEntryPanel
          key={pendingClick.seq}
          open={open}
          onOpenChange={setOpen}
          roundId={roundId}
          lateral={pendingClick.lateral}
          long={pendingClick.long}
          // addShot already revalidatePath's this route, and Next includes
          // the re-rendered RSC payload in the same action response -- no
          // router.refresh() needed, `shots` flows down fresh via props.
          onSaved={() => setOpen(false)}
        />
      )}

      <ShotList shots={shots} />
    </div>
  );
}
