import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { listRounds } from "@/lib/actions/rounds";

// Neither this page nor [roundId] uses a dynamic API, so without this
// they'd be prerendered at build time (npm run build) and serve a stale
// snapshot until the next mutation revalidates them. Harmless under
// `npm run dev`, but needed for `next build`/`next start` to actually
// reflect the DB each request.
export const dynamic = "force-dynamic";

export default async function RoundsPage() {
  const rounds = await listRounds();

  return (
    <div className="mx-auto w-full max-w-md p-4 grid gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Rounds</h1>
        {/* nativeButton=false: render target is a Next <Link> (an <a>),
            not a real <button> -- tells base-ui to adjust its a11y/keyboard
            handling instead of assuming native button semantics. */}
        <Button nativeButton={false} render={<Link href="/rounds/new" />}>
          New Round
        </Button>
      </div>

      {rounds.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No rounds yet. Create your first round to get started.
        </p>
      ) : (
        <div className="grid gap-2">
          {rounds.map((round) => (
            <Link key={round.id} href={`/rounds/${round.id}`}>
              <Card size="sm">
                <CardContent className="flex items-center justify-between">
                  <span className="font-medium">{round.courseName}</span>
                  <span className="text-sm text-muted-foreground">{round.playedOn}</span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
