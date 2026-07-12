export type Column<T> = {
  key: keyof T;
  label: string;
  align?: "left" | "right";
  render?: (val: T[keyof T], row: T) => React.ReactNode;
};

type Props<T> = {
  rows: T[];
  columns: Column<T>[];
  rowKey: (row: T) => string | number;
  empty?: React.ReactNode;
};

export default function RankingTable<T extends object>({ rows, columns, rowKey, empty }: Props<T>) {
  if (rows.length === 0) {
    return (
      <>{empty ?? <p className="text-zinc-500 text-sm py-8 text-center">No data available.</p>}</>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-zinc-800">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-zinc-800 bg-zinc-900">
            {columns.map((col) => (
              <th
                key={String(col.key)}
                className={`px-4 py-3 font-medium text-zinc-400 whitespace-nowrap ${
                  col.align === "left" ? "text-left" : "text-right"
                }`}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={rowKey(row)}
              className="border-b border-zinc-800/50 hover:bg-zinc-800/40 transition-colors last:border-0"
            >
              {columns.map((col) => (
                <td
                  key={String(col.key)}
                  className={`px-4 py-2.5 ${
                    col.align === "left" ? "text-left" : "text-right tabular-nums"
                  }`}
                >
                  {col.render
                    ? col.render(row[col.key], row)
                    : String(row[col.key] ?? "—")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
