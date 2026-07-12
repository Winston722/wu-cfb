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
  start_date: string | null;
  neutral_site: boolean;
  talent: number | null;
  competitive: number | null;
};

// Each page's seasons are derived from its own table: the data pipeline may
// land a new season in one table before the others.
export type RankingData<Row> = { season: number | null; seasons: number[]; rows: Row[] };

export function parseSeason(value: string | undefined): number | null {
  if (!value) return null;
  const n = Number(value);
  return Number.isInteger(n) ? n : null;
}

// Postgres numeric/decimal columns arrive as strings from the driver.
const num = (v: unknown) => Number(v);
const numOrNull = (v: unknown) => (v == null ? null : Number(v));

function pickSeason(requested: number | null, seasons: number[]): number | null {
  if (requested !== null && seasons.includes(requested)) return requested;
  return seasons[0] ?? null;
}

export async function getCombinedRankings(requested: number | null): Promise<RankingData<CombinedRow>> {
  "use cache";
  cacheLife("hours");
  const seasonRows = await sql`SELECT DISTINCT season FROM combined_rankings ORDER BY season DESC`;
  const seasons = seasonRows.map((r) => num(r.season));
  const season = pickSeason(requested, seasons);
  if (season === null) return { season, seasons, rows: [] };
  const rows = await sql`
    SELECT rank, team, wu_rating, underwood_rating, worster_rating, disagreement
    FROM combined_rankings
    WHERE season = ${season}
      AND run_date = (SELECT MAX(run_date) FROM combined_rankings WHERE season = ${season})
    ORDER BY rank`;
  return {
    season,
    seasons,
    rows: rows.map((r) => ({
      rank: num(r.rank),
      team: String(r.team),
      wu_rating: num(r.wu_rating),
      underwood_rating: num(r.underwood_rating),
      worster_rating: num(r.worster_rating),
      disagreement: num(r.disagreement),
    })),
  };
}

export async function getUnderwoodRankings(requested: number | null): Promise<RankingData<UnderwoodRow>> {
  "use cache";
  cacheLife("hours");
  const seasonRows = await sql`SELECT DISTINCT season FROM underwood_rankings ORDER BY season DESC`;
  const seasons = seasonRows.map((r) => num(r.season));
  const season = pickSeason(requested, seasons);
  if (season === null) return { season, seasons, rows: [] };
  const rows = await sql`
    SELECT rank, team, adjusted_rating, rating, std_dev
    FROM underwood_rankings
    WHERE season = ${season}
      AND run_date = (SELECT MAX(run_date) FROM underwood_rankings WHERE season = ${season})
    ORDER BY rank`;
  return {
    season,
    seasons,
    rows: rows.map((r) => ({
      rank: num(r.rank),
      team: String(r.team),
      adjusted_rating: num(r.adjusted_rating),
      rating: num(r.rating),
      std_dev: num(r.std_dev),
    })),
  };
}

export async function getWorsterRankings(requested: number | null): Promise<RankingData<WorsterRow>> {
  "use cache";
  cacheLife("hours");
  const seasonRows = await sql`SELECT DISTINCT season FROM worster_rankings ORDER BY season DESC`;
  const seasons = seasonRows.map((r) => num(r.season));
  const season = pickSeason(requested, seasons);
  if (season === null) return { season, seasons, rows: [] };
  const rows = await sql`
    SELECT rank, team, adjusted_rating, wins, losses
    FROM worster_rankings
    WHERE season = ${season}
      AND run_date = (SELECT MAX(run_date) FROM worster_rankings WHERE season = ${season})
    ORDER BY rank`;
  return {
    season,
    seasons,
    rows: rows.map((r) => ({
      rank: num(r.rank),
      team: String(r.team),
      adjusted_rating: num(r.adjusted_rating),
      wins: num(r.wins),
      losses: num(r.losses),
    })),
  };
}

export async function getUpcomingGames(requested: number | null): Promise<RankingData<UpcomingRow>> {
  "use cache";
  cacheLife("hours");
  const seasonRows = await sql`SELECT DISTINCT season FROM upcoming_games ORDER BY season DESC`;
  const seasons = seasonRows.map((r) => num(r.season));
  const season = pickSeason(requested, seasons);
  if (season === null) return { season, seasons, rows: [] };
  const rows = await sql`
    SELECT game_id, week, home_team, away_team, start_date, neutral_site, talent, competitive
    FROM upcoming_games
    WHERE season = ${season}
      AND run_date = (SELECT MAX(run_date) FROM upcoming_games WHERE season = ${season})
    ORDER BY week, talent DESC NULLS LAST`;
  return {
    season,
    seasons,
    rows: rows.map((r) => ({
      game_id: num(r.game_id),
      week: num(r.week),
      home_team: String(r.home_team),
      away_team: String(r.away_team),
      start_date: r.start_date == null ? null : new Date(r.start_date as string).toISOString(),
      neutral_site: Boolean(r.neutral_site),
      talent: numOrNull(r.talent),
      competitive: numOrNull(r.competitive),
    })),
  };
}
