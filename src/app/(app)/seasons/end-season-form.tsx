"use client";

import { useActionState, useState, useSyncExternalStore } from "react";
import { endSeason, type SeasonFormState } from "@/app/actions/seasons";
import { FormMessage, Input, Label } from "@/components/ui";

// "Today" only exists on the client: the server's timezone can be a day off from the player's.
const noopSubscribe = () => () => {};
const useToday = () => useSyncExternalStore(noopSubscribe, () => new Date().toLocaleDateString("en-CA"), () => "");

export function EndSeasonForm({ number, openWallets }: { number: number; openWallets: number }) {
  const [state, action, pending] = useActionState<SeasonFormState, FormData>(endSeason, undefined);
  const today = useToday();
  const [day, setDay] = useState("");
  const [name, setName] = useState(`Season ${number}`);
  const [confirmation, setConfirmation] = useState("");
  const blocked = openWallets > 0;

  return (
    <form
      action={action}
      className="space-y-4"
      onSubmit={(e) => {
        if (!confirm(`Kết thúc "${name}"? Toàn bộ game, hand log và giao dịch quỹ sẽ bị xóa vĩnh viễn.`)) e.preventDefault();
      }}
    >
      <input type="hidden" name="number" value={number} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="seasonName">Name</Label>
          <Input id="seasonName" name="name" required maxLength={50} value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="seasonEnd">End date</Label>
          <Input id="seasonEnd" name="endedAt" type="date" required value={day || today} max={today || undefined}
            onChange={(e) => setDay(e.target.value)} />
        </div>
      </div>
      <div>
        <Label htmlFor="seasonConfirm">
          Type <span className="font-mono font-semibold">{name}</span> to confirm
        </Label>
        <Input id="seasonConfirm" name="confirm" autoComplete="off" value={confirmation}
          onChange={(e) => setConfirmation(e.target.value)} />
      </div>
      <FormMessage error={state?.error} />
      <button
        type="submit"
        disabled={pending || blocked || confirmation.trim() !== name.trim()}
        className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
      >
        {pending ? "Ending…" : `End ${name}`}
      </button>
    </form>
  );
}
