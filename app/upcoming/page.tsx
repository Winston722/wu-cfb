import type { Metadata } from "next";
import { Suspense } from "react";
import { getUpcomingGames, parseSeason, type UpcomingRow } from "@/lib/queries";
import RankingTable, { type Column } from "@/components/RankingTable";
import PageHeader from "@/components/PageHeader";

export const metadata: Metadata = { title: "Upcoming Games" };

// Fixed timezone so the rendered kickoff time doesn't depend on server locale.
const kickoffFmt = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

function kickoff(value: string | null) {
  if (!value) return <span className="text-zinc-600">—</span>;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return <span className="text-zinc-600">—</span>;
  return <span className="whitespace-nowrap">{kickoffFmt.format(date)}</span>;
}

function indexBar(num: number | null, color: string) {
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

const columns: Column<UpcomingRow>[] = [
  { key: "week",         label: "Wk",           align: "right" },
  { key: "home_team",    label: "Home",         align: "left"  },
  { key: "away_team",    label: "Away",         align: "left"  },
  { key: "start_date",   label: "Kickoff (ET)", align: "left",
    render: (v) => kickoff(v as string | null) },
  { key: "talent",       label: "Talent",       align: "right",
    render: (v) => indexBar(v as number | null, "bg-amber-400") },
  { key: "competitive",  label: "Competitive",  align: "right",
    render: (v) => indexBar(v as number | null, "bg-sky-400") },
  { key: "neutral_site", label: "Neutral",      align: "right",
    render: (v) => (v ? "Yes" : "No") },
];

const header = {
  title: "Upcoming Games",
  description:
    "Unplayed games involving at least one FBS team, sorted by week then talent. Talent and Competitive indices are 0–1 scales derived from WU ratings.",
};

type SearchParams = Promise<{ season?: string }>;

export default function UpcomingPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense
      fallback={
        <>
          <PageHeader {...header} season={null} />
          <p className="text-zinc-500 text-sm py-8 text-center">Loading games…</p>
        </>
      }
    >
      <UpcomingGames searchParams={searchParams} />
    </Suspense>
  );
}

async function UpcomingGames({ searchParams }: { searchParams: SearchParams }) {
  // Awaiting searchParams defers this subtree to request time, so `next build`
  // doesn't need a database; the cached query fills on the first request and
  // is served for the next hour.
  const requested = parseSeason((await searchParams).season);
  const { season, seasons, rows } = await getUpcomingGames(requested);

  return (
    <>
      <PageHeader {...header} season={season} seasons={seasons} />
      <RankingTable
        rows={rows}
        columns={columns}
        rowKey={(r) => r.game_id}
        empty={
          <div className="text-center py-24 text-zinc-500">
            <p className="text-lg font-medium">No upcoming games</p>
            <p className="text-sm mt-1">Check back during the season.</p>
          </div>
        }
      />
    </>
  );
}
