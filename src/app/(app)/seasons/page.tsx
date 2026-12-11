import Link from "next/link";
import { CollapsibleSection } from "@/components/collapsible-section";
import { Card, Money, TableCard } from "@/components/ui";
import { requireUser } from "@/lib/dal";
import { formatDate } from "@/lib/dates";
import { prisma } from "@/lib/prisma";
import { getLeaderboards, type Leaderboards } from "@/lib/stats";
import { EndSeasonForm } from "./end-season-form";

export default async function SeasonsPage() {
  const me = await requireUser();
  const isAdmin = me.role === "ADMIN";
  const [seasons, boards] = await Promise.all([
    prisma.season.findMany({ orderBy: { number: "desc" } }),
    isAdmin ? getLeaderboards() : null,
  ]);
  const current = (seasons[0]?.number ?? 0) + 1;
  const openWallets = boards?.all.filter((p) => p.wallet !== 0) ?? [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold">Seasons</h1>
        <p lang="vi" className="text-sm text-neutral-500">
          Đang chơi Season {current}. Bảng xếp hạng cuối cùng của các mùa đã kết thúc được lưu ở đây.
        </p>
      </div>

      <CollapsibleSection title="Past seasons">
        {seasons.length === 0 ? (
          <Card lang="vi" className="text-center text-neutral-500">Chưa có mùa nào kết thúc.</Card>
        ) : (
          <TableCard>
            <table className="w-full text-sm">
              <thead className="text-left text-neutral-500">
                <tr className="border-b border-neutral-200 dark:border-neutral-800">
                  <th className="px-4 py-2">Season</th>
                  <th className="px-4 py-2">Ended</th>
                  <th className="px-4 py-2">Top player</th>
                  <th className="px-4 py-2 text-right">Profit</th>
                </tr>
              </thead>
              <tbody>
                {seasons.map((s) => {
                  const top = (s.leaderboards as unknown as Leaderboards).all[0];
                  return (
                    <tr key={s.number} className="border-b border-neutral-100 last:border-0 dark:border-neutral-800">
                      <td className="px-4 py-2 font-medium">
                        <Link href={`/seasons/${s.number}`} className="text-emerald-600 hover:underline">{s.name}</Link>
                      </td>
                      <td className="px-4 py-2 whitespace-nowrap">{formatDate(s.endedAt)}</td>
                      <td className="px-4 py-2">{top?.displayName ?? "—"}</td>
                      <td className="px-4 py-2 text-right">{top ? <Money cents={top.net} /> : "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </TableCard>
        )}
      </CollapsibleSection>

      {isAdmin && (
        <CollapsibleSection title={`End Season ${current}`}>
          <Card className="space-y-4 text-sm">
            <div lang="vi" className="space-y-2 text-neutral-600 dark:text-neutral-300">
              <p>
                Lưu bảng xếp hạng hiện tại (Overall / Tournaments / Cash) thành một mùa, rồi{" "}
                <strong>xóa vĩnh viễn</strong> toàn bộ game, kết quả, hand log và giao dịch quỹ; vương miện và số dư đầu kỳ
                về 0. Tài khoản, mật khẩu, poker name và liên kết Poker Now được giữ nguyên.
              </p>
              <p>Nên backup database trước khi bấm. Chỉ kết thúc được khi ví của tất cả mọi người đều bằng 0.</p>
            </div>
            {openWallets.length > 0 && (
              <p lang="vi" className="text-red-600">
                Còn {openWallets.length} ví chưa về 0 ({openWallets.map((p) => p.displayName).join(", ")}).{" "}
                <Link href="/fund" className="underline">Settle ở trang Fund</Link> trước.
              </p>
            )}
            <EndSeasonForm number={current} openWallets={openWallets.length} />
          </Card>
        </CollapsibleSection>
      )}
    </div>
  );
}
