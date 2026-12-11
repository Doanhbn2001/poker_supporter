"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/dal";
import { parseDay } from "@/lib/dates";
import { prisma } from "@/lib/prisma";
import { getLeaderboards } from "@/lib/stats";

export type SeasonFormState = { error?: string } | undefined;

/**
 * Ends the current season: stores its final leaderboards as a `Season`, then deletes every game (with its
 * results and hand logs) and fund transaction and zeroes crowns and opening balances. Players, their
 * passwords and Poker Now aliases stay. Refused while any wallet is open, so no one's money is lost.
 */
export async function endSeason(_state: SeasonFormState, formData: FormData): Promise<SeasonFormState> {
  await requireAdmin();

  const number = Number(formData.get("number"));
  const name = String(formData.get("name") ?? "").trim();
  const day = parseDay(String(formData.get("endedAt") ?? ""));
  const confirmation = String(formData.get("confirm") ?? "").trim();

  const last = await prisma.season.aggregate({ _max: { number: true } });
  const current = (last._max.number ?? 0) + 1;
  // Guards against a stale tab ending the season after someone else already did.
  if (number !== current) return { error: "The season has changed since this page loaded. Reload and try again." };
  if (!name || name.length > 50) return { error: "Name: 1–50 characters." };
  if (!day) return { error: "Pick the end date." };
  if (confirmation !== name) return { error: `Type "${name}" to confirm.` };

  const boards = await getLeaderboards();
  if (boards.all.length === 0) return { error: "Nothing to archive: no games or transactions this season." };
  const open = boards.all.filter((p) => p.wallet !== 0);
  if (open.length > 0) {
    return { error: `Settle the fund first: ${open.map((p) => p.displayName).join(", ")} still have a non-zero wallet.` };
  }

  await prisma.$transaction([
    prisma.season.create({ data: { number, name, endedAt: day, leaderboards: boards } }),
    // Results, hand logs and hands cascade from their game.
    prisma.gameSession.deleteMany(),
    prisma.transaction.deleteMany(),
    prisma.user.updateMany({ data: { crowns: 0, openingBalance: 0 } }),
  ]);
  revalidatePath("/", "layout");
  redirect(`/seasons/${number}`);
}
