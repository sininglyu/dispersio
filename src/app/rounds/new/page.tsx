import { RoundForm } from "@/components/round-form";

export default function NewRoundPage() {
  return (
    <div className="mx-auto w-full max-w-md p-4 grid gap-4">
      <h1 className="text-xl font-semibold">New round</h1>
      <RoundForm />
    </div>
  );
}
