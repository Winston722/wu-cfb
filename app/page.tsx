import { getCombinedRankings, getLatestSeason, type CombinedRow } from "@/lib/queries";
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

export default async function CombinedPage() {
  const season = await getLatestSeason();
  const rows = season ? await getCombinedRankings(season) : [];

  return (
    <>
      <PageHeader
        title="WU Rankings"
        description="Ensemble of power ratings (Underwood) and résumé rankings (Worster), averaged into a single WU rating. Disagreement shows how much the models diverge, scaled by rank."
        season={season}
      />
      <RankingTable rows={rows} columns={columns} />
    </>
  );
}
