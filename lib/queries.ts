import { cacheLife } from "next/cache";
import sql from "./db";

export type CombinedRow = {
  rank: number;
  team: string;
  wu_rating: number;
  underwood_rating: number;
  worster_rating: number;
  disagreement: number;
};
export type UnderwoodRow = {
  rank: number;
  team: string;
  adjusted_rating: number;
  rating: number;
  std_dev: number;
};
export type WorsterRow = {
  rank: number;
  team: string;
  adjusted_rating: number;
  wins: number;
  losses: number;
};
export type UpcomingRow = {
  game_id: number;
  week: number;
  home_team: string;
  away_team: string;
  start_date: string;
  neutral_site: boolean;
  talent: number | null;
  competitive: number | null;
};

// Each page's latest season is derived from its own table: the data pipeline
// may land a new season in one table before the others.
export type RankingData<Row> = { season: number | null; rows: Row[] };

export async function getCombinedRankings(): Promise<RankingData<CombinedRow>> {
  "use cache";
  cacheLife("hours");
  const seasons = await sql`SELECT MAX(season) AS season FROM combined_rankings`;
  const season = (seasons[0]?.season as number | null) ?? null;
  if (season === null) return { season: null, rows: [] };
  const rows = await sql`
    SELECT rank, team, wu_rating, underwood_rating, worster_rating, disagreement
    FROM combined_rankings
    WHERE season = ${season}
      AND run_date = (SELECT MAX(run_date) FROM combined_rankings WHERE season = ${season})
    ORDER BY rank`;
  return { season, rows: rows as unknown as CombinedRow[] };
}

export async function getUnderwoodRankings(): Promise<RankingData<UnderwoodRow>> {
  "use cache";
  cacheLife("hours");
  const seasons = await sql`SELECT MAX(season) AS season FROM underwood_rankings`;
  const season = (seasons[0]?.season as number | null) ?? null;
  if (season === null) return { season: null, rows: [] };
  const rows = await sql`
    SELECT rank, team, adjusted_rating, rating, std_dev
    FROM underwood_rankings
    WHERE season = ${season}
      AND run_date = (SELECT MAX(run_date) FROM underwood_rankings WHERE season = ${season})
    ORDER BY rank`;
  return { season, rows: rows as unknown as UnderwoodRow[] };
}

export async function getWorsterRankings(): Promise<RankingData<WorsterRow>> {
  "use cache";
  cacheLife("hours");
  const seasons = await sql`SELECT MAX(season) AS season FROM worster_rankings`;
  const season = (seasons[0]?.season as number | null) ?? null;
  if (season === null) return { season: null, rows: [] };
  const rows = await sql`
    SELECT rank, team, adjusted_rating, wins, losses
    FROM worster_rankings
    WHERE season = ${season}
      AND run_date = (SELECT MAX(run_date) FROM worster_rankings WHERE season = ${season})
    ORDER BY rank`;
  return { season, rows: rows as unknown as WorsterRow[] };
}

export async function getUpcomingGames(): Promise<RankingData<UpcomingRow>> {
  "use cache";
  cacheLife("hours");
  const seasons = await sql`SELECT MAX(season) AS season FROM upcoming_games`;
  const season = (seasons[0]?.season as number | null) ?? null;
  if (season === null) return { season: null, rows: [] };
  const rows = await sql`
    SELECT game_id, week, home_team, away_team, start_date, neutral_site, talent, competitive
    FROM upcoming_games
    WHERE season = ${season}
      AND run_date = (SELECT MAX(run_date) FROM upcoming_games WHERE season = ${season})
    ORDER BY week, talent DESC NULLS LAST`;
  return { season, rows: rows as unknown as UpcomingRow[] };
}
