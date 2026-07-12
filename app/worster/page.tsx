import { Suspense } from "react";
import { connection } from "next/server";
import { getWorsterRankings, type WorsterRow } from "@/lib/queries";
import RankingTable from "@/components/RankingTable";
import PageHeader from "@/components/PageHeader";

const n = (v: unknown) => Number(v);

const columns = [
  { key: "rank"            as keyof WorsterRow, label: "#",           align: "right" as const },
  { key: "team"            as keyof WorsterRow, label: "Team",        align: "left"  as const },
  { key: "adjusted_rating" as keyof WorsterRow, label: "Adj. Rating", align: "right" as const,
    render: (v: WorsterRow[keyof WorsterRow]) => n(v).toFixed(2) },
  { key: "wins"            as keyof WorsterRow, label: "W",           align: "right" as const },
  { key: "losses"          as keyof WorsterRow, label: "L",           align: "right" as const },
];

const header = {
  title: "Worster Rankings",
  description:
    "Pure win/loss résumé rankings. Teams are sorted by wins, then by the quality of opponents beaten and lost to at increasing depth. Adjusted rating applies a depth-decay gap to produce a continuous scale.",
};

export default function WorsterPage() {
  return (
    <Suspense
      fallback={
        <>
          <PageHeader {...header} season={null} />
          <p className="text-zinc-500 text-sm py-8 text-center">Loading rankings…</p>
        </>
      }
    >
      <WorsterRankings />
    </Suspense>
  );
}

async function WorsterRankings() {
  // Defer to request time so `next build` doesn't need a database; the cached
  // query fills on the first request and is served for the next hour.
  await connection();
  const { season, rows } = await getWorsterRankings();

  return (
    <>
      <PageHeader {...header} season={season} />
      <RankingTable rows={rows} columns={columns} />
    </>
  );
}
