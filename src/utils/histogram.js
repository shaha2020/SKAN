export const mergeHistogramColumns = (histogramResponse) => {
  const series = histogramResponse?.data ?? [];
  const byKey = new Map();

  for (const h of series) {
    const type = String(h.histogramType ?? '').toLowerCase();
    const field = type.includes('risk')
      ? 'risks'
      : type.includes('total')
        ? 'total'
        : null;
    if (!field) continue;

    for (const pt of h.data ?? []) {
      if (!pt?.date) continue;
      const d = new Date(pt.date);
      const key = d.toISOString().slice(0, 10);
      if (!byKey.has(key)) {
        byKey.set(key, { date: d, total: 0, risks: 0 });
      }
      const row = byKey.get(key);
      row[field] = Number(pt.value) || 0;
    }
  }

  return [...byKey.values()].sort((a, b) => a.date - b.date);
};
