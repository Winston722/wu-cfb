import { getUpcomingGames, getLatestSeason, type UpcomingRow } from "@/lib/queries";
import RankingTable from "@/components/RankingTable";
import PageHeader from "@/components/PageHeader";

const n = (v: unknown) => (v === null || v === undefined ? null : Number(v));

function indexBar(value: unknown, color: string) {
  const num = n(value);
  if (num === null) return <span className="text-zinc-600">—</span>;
  return (
    <div className="flex items-center gap-2 justify-end">
      <span className="tabular-nums">{num.toFixed(2)}</span>
      <div className="w-12 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${color}`}
          style={{ width: `${Math.max(0, Math.min(100, num * 100))}%` }}
        />
      </div>
    </div>
  );
}

const columns = [
  { key: "week"         as keyof UpcomingRow, label: "Wk",          align: "right" as const },
  { key: "home_team"    as keyof UpcomingRow, label: "Home",        align: "left"  as const },
  { key: "away_team"    as keyof UpcomingRow, label: "Away",        align: "left"  as const },
  { key: "talent"       as keyof UpcomingRow, label: "Talent",      align: "right" as const,
    render: (v: UpcomingRow[keyof UpcomingRow]) => indexBar(v, "bg-amber-400") },
  { key: "competitive"  as keyof UpcomingRow, label: "Competitive", align: "right" as const,
    render: (v: UpcomingRow[keyof UpcomingRow]) => indexBar(v, "bg-sky-400") },
  { key: "neutral_site" as keyof UpcomingRow, label: "Neutral",     align: "right" as const,
    render: (v: UpcomingRow[keyof UpcomingRow]) => v ? "Yes" : "No" },
];

export default async function UpcomingPage() {
  const season = await getLatestSeason();
  const rows = season ? await getUpcomingGames(season) : [];

  return (
    <>
      <PageHeader
        title="Upcoming Games"
        description="Unplayed games involving at least one FBS team, sorted by week then talent. Talent and Competitive indices are 0–1 scales derived from WU ratings."
        season={season}
      />
      {rows.length === 0 ? (
        <div className="text-center py-24 text-zinc-500">
          <p className="text-lg font-medium">No upcoming games</p>
          <p className="text-sm mt-1">Check back during the season.</p>
        </div>
      ) : (
        <RankingTable rows={rows} columns={columns} />
      )}
    </>
  );
}
