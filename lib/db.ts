import { neon } from "@neondatabase/serverless";

let client: ReturnType<typeof neon> | null = null;

// Lazy init: `next build` imports this module while collecting page data,
// which must not require DATABASE_URL to be set.
export default function sql(
  strings: TemplateStringsArray,
  ...params: unknown[]
): Promise<Record<string, unknown>[]> {
  client ??= neon(process.env.DATABASE_URL!);
  return client(strings, ...params) as Promise<Record<string, unknown>[]>;
}
