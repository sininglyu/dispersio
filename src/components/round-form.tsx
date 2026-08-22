"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createRound } from "@/lib/actions/rounds";

// Local date, not UTC — new Date().toISOString() is UTC, which for a
// US-timezone user logging a round in the evening would default to
// tomorrow. Computed via a lazy useState initializer (not an effect —
// this is local-only app, so SSR and the browser are the same machine/
// timezone, no hydration-mismatch risk to guard against here).
function todayLocal(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function RoundForm() {
  const router = useRouter();
  const [courseName, setCourseName] = useState("");
  const [playedOn, setPlayedOn] = useState(() => todayLocal());
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      try {
        const { id } = await createRound({ courseName, playedOn });
        router.push(`/rounds/${id}`);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to create round");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <div className="grid gap-1">
        <Label htmlFor="courseName">Course name</Label>
        <Input
          id="courseName"
          required
          value={courseName}
          onChange={(e) => setCourseName(e.target.value)}
        />
      </div>
      <div className="grid gap-1">
        <Label htmlFor="playedOn">Played on</Label>
        <Input
          id="playedOn"
          type="date"
          required
          value={playedOn}
          onChange={(e) => setPlayedOn(e.target.value)}
        />
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button type="submit" disabled={pending}>
        {pending ? "Creating…" : "Create round"}
      </Button>
    </form>
  );
}
