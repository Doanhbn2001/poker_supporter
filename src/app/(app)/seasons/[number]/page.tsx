import Link from "next/link";
import { notFound } from "next/navigation";
import { LeaderboardTabs } from "@/components/leaderboard-tabs";
import { requireUser } from "@/lib/dal";
import { formatDate } from "@/lib/dates";
import { prisma } from "@/lib/prisma";
import type { Leaderboards } from "@/lib/stats";

export default async function SeasonPage({ params }: PageProps<"/seasons/[number]">) {
  await requireUser();
  const number = Number((await params).number);
  if (!Number.isInteger(number)) notFound();
  const season = await prisma.season.findUnique({ where: { number } });
  if (!season) notFound();

  return (
    <div className="space-y-6">
      <div>
        <Link href="/seasons" className="text-sm text-emerald-600 hover:underline">← All seasons</Link>
        <h1 className="mt-1 text-xl font-semibold">{season.name}</h1>
        <p lang="vi" className="text-sm text-neutral-500">Bảng xếp hạng chốt ngày {formatDate(season.endedAt)}.</p>
      </div>
      <LeaderboardTabs boards={season.leaderboards as unknown as Leaderboards} />
    </div>
  );
}
