"use client";

import { useRouter } from "next/navigation";

type Props = {
  seasons: number[];
  current: number;
};

export default function SeasonSelect({ seasons, current }: Props) {
  const router = useRouter();

  return (
    <select
      value={current}
      onChange={(e) => router.push(`?season=${e.target.value}`)}
      aria-label="Season"
      className="text-sm text-amber-400 font-medium bg-transparent border border-zinc-800 rounded px-1.5 py-0.5 hover:border-zinc-600 transition-colors cursor-pointer"
    >
      {seasons.map((s) => (
        <option key={s} value={s} className="bg-zinc-900 text-zinc-100">
          {s}
        </option>
      ))}
    </select>
  );
}
