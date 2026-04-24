import { getWorsterRankings, getLatestSeason, type WorsterRow } from "@/lib/queries";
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

export default async function WorsterPage() {
  const season = await getLatestSeason();
  const rows = season ? await getWorsterRankings(season) : [];

  return (
    <>
      <PageHeader
        title="Worster Rankings"
        description="Pure win/loss résumé rankings. Teams are sorted by wins, then by the quality of opponents beaten and lost to at increasing depth. Adjusted rating applies a depth-decay gap to produce a continuous scale."
        season={season}
      />
      <RankingTable rows={rows} columns={columns} />
    </>
  );
}
