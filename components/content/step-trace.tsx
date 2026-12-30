export function StepTrace({
  title,
  columns,
  rows,
}: {
  title?: string;
  columns: string[];
  rows: string[][];
}) {
  return (
    <div className="my-5 overflow-x-auto rounded-xl border border-border bg-surface-elevated shadow-[var(--shadow-sm)]">
      {title && (
        <p className="border-b border-border px-4 py-2 text-sm font-semibold">
          {title}
        </p>
      )}
      <table className="w-full border-collapse text-left text-sm">
        <thead className="bg-surface-muted">
          <tr>
            {columns.map((column, index) => (
              <th key={index} className="px-4 py-2 font-semibold">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex} className="border-t border-border">
              {columns.map((_, cellIndex) => (
                <td key={cellIndex} className="px-4 py-2 font-mono text-[0.85em]">
                  {row[cellIndex] ?? ""}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
