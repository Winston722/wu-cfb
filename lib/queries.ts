import sql from "./db";

export type Season = { season: number; run_date: string };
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

export async function getSeasons(): Promise<number[]> {
  const rows = await sql`SELECT DISTINCT season FROM combined_rankings ORDER BY season DESC`;
  return rows.map((r) => r.season as number);
}

export async function getLatestSeason(): Promise<number | null> {
  const seasons = await getSeasons();
  return seasons[0] ?? null;
}

export async function getCombinedRankings(season: number): Promise<CombinedRow[]> {
  const latest = await sql`
    SELECT MAX(run_date) AS run_date FROM combined_rankings WHERE season = ${season}`;
  const runDate = latest[0]?.run_date;
  if (!runDate) return [];
  return sql`
    SELECT rank, team, wu_rating, underwood_rating, worster_rating, disagreement
    FROM combined_rankings
    WHERE season = ${season} AND run_date = ${runDate}
    ORDER BY rank` as unknown as Promise<CombinedRow[]>;
}

export async function getUnderwoodRankings(season: number): Promise<UnderwoodRow[]> {
  const latest = await sql`
    SELECT MAX(run_date) AS run_date FROM underwood_rankings WHERE season = ${season}`;
  const runDate = latest[0]?.run_date;
  if (!runDate) return [];
  return sql`
    SELECT rank, team, adjusted_rating, rating, std_dev
    FROM underwood_rankings
    WHERE season = ${season} AND run_date = ${runDate}
    ORDER BY rank` as unknown as Promise<UnderwoodRow[]>;
}

export async function getWorsterRankings(season: number): Promise<WorsterRow[]> {
  const latest = await sql`
    SELECT MAX(run_date) AS run_date FROM worster_rankings WHERE season = ${season}`;
  const runDate = latest[0]?.run_date;
  if (!runDate) return [];
  return sql`
    SELECT rank, team, adjusted_rating, wins, losses
    FROM worster_rankings
    WHERE season = ${season} AND run_date = ${runDate}
    ORDER BY rank` as unknown as Promise<WorsterRow[]>;
}

export async function getUpcomingGames(season: number): Promise<UpcomingRow[]> {
  const latest = await sql`
    SELECT MAX(run_date) AS run_date FROM upcoming_games WHERE season = ${season}`;
  const runDate = latest[0]?.run_date;
  if (!runDate) return [];
  return sql`
    SELECT game_id, week, home_team, away_team, start_date, neutral_site, talent, competitive
    FROM upcoming_games
    WHERE season = ${season} AND run_date = ${runDate}
    ORDER BY week, talent DESC NULLS LAST` as unknown as Promise<UpcomingRow[]>;
}
