import { getUnderwoodRankings, getLatestSeason, type UnderwoodRow } from "@/lib/queries";
import RankingTable from "@/components/RankingTable";
import PageHeader from "@/components/PageHeader";

const n = (v: unknown) => Number(v);

const columns = [
  { key: "rank"            as keyof UnderwoodRow, label: "#",           align: "right" as const },
  { key: "team"            as keyof UnderwoodRow, label: "Team",        align: "left"  as const },
  { key: "adjusted_rating" as keyof UnderwoodRow, label: "Adj. Rating", align: "right" as const,
    render: (v: UnderwoodRow[keyof UnderwoodRow]) => n(v).toFixed(2) },
  { key: "rating"          as keyof UnderwoodRow, label: "Raw Rating",  align: "right" as const,
    render: (v: UnderwoodRow[keyof UnderwoodRow]) => n(v).toFixed(2) },
  { key: "std_dev"         as keyof UnderwoodRow, label: "Std Dev",     align: "right" as const,
    render: (v: UnderwoodRow[keyof UnderwoodRow]) => n(v).toFixed(2) },
];

export default async function UnderwoodPage() {
  const season = await getLatestSeason();
  const rows = season ? await getUnderwoodRankings(season) : [];

  return (
    <>
      <PageHeader
        title="Underwood Rankings"
        description="Weighted least-squares power ratings based on margin of victory, adjusted for home field advantage and recency. Adjusted rating is scaled to [−30, +30] across FBS teams."
        season={season}
      />
      <RankingTable rows={rows} columns={columns} />
    </>
  );
}
