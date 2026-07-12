import type { Metadata } from "next";
import { Suspense } from "react";
import { getWorsterRankings, parseSeason, type WorsterRow } from "@/lib/queries";
import RankingTable, { type Column } from "@/components/RankingTable";
import PageHeader from "@/components/PageHeader";

export const metadata: Metadata = { title: "Worster Rankings" };

const columns: Column<WorsterRow>[] = [
  { key: "rank",            label: "#",           align: "right" },
  { key: "team",            label: "Team",        align: "left"  },
  { key: "adjusted_rating", label: "Adj. Rating", align: "right", render: (v) => (v as number).toFixed(2) },
  { key: "wins",            label: "W",           align: "right" },
  { key: "losses",          label: "L",           align: "right" },
];

const header = {
  title: "Worster Rankings",
  description:
    "Pure win/loss résumé rankings. Teams are sorted by wins, then by the quality of opponents beaten and lost to at increasing depth. Adjusted rating applies a depth-decay gap to produce a continuous scale.",
};

type SearchParams = Promise<{ season?: string }>;

export default function WorsterPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense
      fallback={
        <>
          <PageHeader {...header} season={null} />
          <p className="text-zinc-500 text-sm py-8 text-center">Loading rankings…</p>
        </>
      }
    >
      <WorsterRankings searchParams={searchParams} />
    </Suspense>
  );
}

async function WorsterRankings({ searchParams }: { searchParams: SearchParams }) {
  // Awaiting searchParams defers this subtree to request time, so `next build`
  // doesn't need a database; the cached query fills on the first request and
  // is served for the next hour.
  const requested = parseSeason((await searchParams).season);
  const { season, seasons, rows } = await getWorsterRankings(requested);

  return (
    <>
      <PageHeader {...header} season={season} seasons={seasons} />
      <RankingTable rows={rows} columns={columns} rowKey={(r) => r.team} />
    </>
  );
}
