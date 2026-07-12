import { Suspense } from "react";
import { connection } from "next/server";
import { getCombinedRankings, type CombinedRow } from "@/lib/queries";
import RankingTable from "@/components/RankingTable";
import PageHeader from "@/components/PageHeader";

const n = (v: unknown) => Number(v);

function ratingBar(value: unknown) {
  const num = n(value);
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

const columns = [
  { key: "rank"             as keyof CombinedRow, label: "#",            align: "right" as const },
  { key: "team"             as keyof CombinedRow, label: "Team",         align: "left"  as const },
  { key: "wu_rating"        as keyof CombinedRow, label: "WU Rating",    align: "right" as const,
    render: (v: CombinedRow[keyof CombinedRow]) => ratingBar(v) },
  { key: "underwood_rating" as keyof CombinedRow, label: "Underwood",    align: "right" as const,
    render: (v: CombinedRow[keyof CombinedRow]) => n(v).toFixed(2) },
  { key: "worster_rating"   as keyof CombinedRow, label: "Worster",      align: "right" as const,
    render: (v: CombinedRow[keyof CombinedRow]) => n(v).toFixed(2) },
  { key: "disagreement"     as keyof CombinedRow, label: "Disagreement", align: "right" as const,
    render: (v: CombinedRow[keyof CombinedRow]) => n(v).toFixed(2) },
];

const header = {
  title: "WU Rankings",
  description:
    "Ensemble of power ratings (Underwood) and résumé rankings (Worster), averaged into a single WU rating. Disagreement shows how much the models diverge, scaled by rank.",
};

export default function CombinedPage() {
  return (
    <Suspense
      fallback={
        <>
          <PageHeader {...header} season={null} />
          <p className="text-zinc-500 text-sm py-8 text-center">Loading rankings…</p>
        </>
      }
    >
      <CombinedRankings />
    </Suspense>
  );
}

async function CombinedRankings() {
  // Defer to request time so `next build` doesn't need a database; the cached
  // query fills on the first request and is served for the next hour.
  await connection();
  const { season, rows } = await getCombinedRankings();

  return (
    <>
      <PageHeader {...header} season={season} />
      <RankingTable rows={rows} columns={columns} />
    </>
  );
}
