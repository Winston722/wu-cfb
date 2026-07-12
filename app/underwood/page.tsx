import type { Metadata } from "next";
import { Suspense } from "react";
import { getUnderwoodRankings, parseSeason, type UnderwoodRow } from "@/lib/queries";
import RankingTable, { type Column } from "@/components/RankingTable";
import PageHeader from "@/components/PageHeader";

export const metadata: Metadata = { title: "Underwood Rankings" };

const columns: Column<UnderwoodRow>[] = [
  { key: "rank",            label: "#",           align: "right" },
  { key: "team",            label: "Team",        align: "left"  },
  { key: "adjusted_rating", label: "Adj. Rating", align: "right", render: (v) => (v as number).toFixed(2) },
  { key: "rating",          label: "Raw Rating",  align: "right", render: (v) => (v as number).toFixed(2) },
  { key: "std_dev",         label: "Std Dev",     align: "right", render: (v) => (v as number).toFixed(2) },
];

const header = {
  title: "Underwood Rankings",
  description:
    "Weighted least-squares power ratings based on margin of victory, adjusted for home field advantage and recency. Adjusted rating is scaled to [−30, +30] across FBS teams.",
};

type SearchParams = Promise<{ season?: string }>;

export default function UnderwoodPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense
      fallback={
        <>
          <PageHeader {...header} season={null} />
          <p className="text-zinc-500 text-sm py-8 text-center">Loading rankings…</p>
        </>
      }
    >
      <UnderwoodRankings searchParams={searchParams} />
    </Suspense>
  );
}

async function UnderwoodRankings({ searchParams }: { searchParams: SearchParams }) {
  // Awaiting searchParams defers this subtree to request time, so `next build`
  // doesn't need a database; the cached query fills on the first request and
  // is served for the next hour.
  const requested = parseSeason((await searchParams).season);
  const { season, seasons, rows } = await getUnderwoodRankings(requested);

  return (
    <>
      <PageHeader {...header} season={season} seasons={seasons} />
      <RankingTable rows={rows} columns={columns} rowKey={(r) => r.team} />
    </>
  );
}
