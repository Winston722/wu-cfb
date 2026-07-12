import type { Metadata } from "next";
import { Suspense } from "react";
import { getCombinedRankings, parseSeason, type CombinedRow } from "@/lib/queries";
import RankingTable, { type Column } from "@/components/RankingTable";
import PageHeader from "@/components/PageHeader";

// The root layout's title template only applies to child segments, so the
// home page (same segment) spells out the full title.
export const metadata: Metadata = { title: "WU Rankings — WU CFB" };

function ratingBar(num: number) {
  const pct = ((num + 30) / 60) * 100;
  return (
    <div className="flex items-center gap-2 justify-end">
      <span className="tabular-nums">{num.toFixed(2)}</span>
      <div className="w-16 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-amber-400 rounded-full"
          style={{ width: `${Math.max(0, Math.min(100, pct))}%` }}
        />
      </div>
    </div>
  );
}

const columns: Column<CombinedRow>[] = [
  { key: "rank",             label: "#",            align: "right" },
  { key: "team",             label: "Team",         align: "left"  },
  { key: "wu_rating",        label: "WU Rating",    align: "right", render: (v) => ratingBar(v as number) },
  { key: "underwood_rating", label: "Underwood",    align: "right", render: (v) => (v as number).toFixed(2) },
  { key: "worster_rating",   label: "Worster",      align: "right", render: (v) => (v as number).toFixed(2) },
  { key: "disagreement",     label: "Disagreement", align: "right", render: (v) => (v as number).toFixed(2) },
];

const header = {
  title: "WU Rankings",
  description:
    "Ensemble of power ratings (Underwood) and résumé rankings (Worster), averaged into a single WU rating. Disagreement shows how much the models diverge, scaled by rank.",
};

type SearchParams = Promise<{ season?: string }>;

export default function CombinedPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense
      fallback={
        <>
          <PageHeader {...header} season={null} />
          <p className="text-zinc-500 text-sm py-8 text-center">Loading rankings…</p>
        </>
      }
    >
      <CombinedRankings searchParams={searchParams} />
    </Suspense>
  );
}

async function CombinedRankings({ searchParams }: { searchParams: SearchParams }) {
  // Awaiting searchParams defers this subtree to request time, so `next build`
  // doesn't need a database; the cached query fills on the first request and
  // is served for the next hour.
  const requested = parseSeason((await searchParams).season);
  const { season, seasons, rows } = await getCombinedRankings(requested);

  return (
    <>
      <PageHeader {...header} season={season} seasons={seasons} />
      <RankingTable rows={rows} columns={columns} rowKey={(r) => r.team} />
    </>
  );
}
