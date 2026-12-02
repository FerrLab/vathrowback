const DAY_MS = 86400000;

/**
 * Lays the year out GitHub-style: one column per week, Sunday on top,
 * with 1 January on its real weekday. Levels are relative to the member's busiest day.
 */
export function heatmapLayout(days: number[], year: number) {
  const newYear = Date.UTC(year, 0, 1);
  const offset = new Date(newYear).getUTCDay();
  const busiest = Math.max(1, ...days);

  const cells = days.map((count, index) => {
    const slot = offset + index;
    return { index, count, column: Math.floor(slot / 7), row: slot % 7, level: count > 0 ? Math.min(4, Math.ceil((count / busiest) * 4)) : 0 };
  });

  const months = Array.from({ length: 12 }, (_, month) => {
    const firstDay = Math.round((Date.UTC(year, month, 1) - newYear) / DAY_MS);
    return { month: month + 1, column: Math.floor((offset + firstDay) / 7) };
  });

  return { cells, months, columns: Math.ceil((offset + days.length) / 7) };
}
