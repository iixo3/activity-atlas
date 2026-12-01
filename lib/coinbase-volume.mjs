/** Retain the last published Coinbase volume without changing its observations. */
export function retainCoinbaseVolume(previous, failure, checkedAt) {
  const series = previous?.series?.find((item) => item.id === "cex-coinbase-volume");
  const source = previous?.sources?.find((item) => item.key === "coinbaseVolume");
  const status = previous?.meta?.feedStatus?.["cex-coinbase-volume"];
  const retrievedAt = status?.retrievedAt ?? source?.retrievedAt ?? previous?.meta?.generatedAt;
  const validPoints = Array.isArray(series?.points) && series.points.length > 0
    && series.points.every((point) => point.date && Number.isFinite(point.value) && point.value >= 0)
    && series.points.some((point) => point.value > 0);
  if (!validPoints || !source || !Number.isFinite(Date.parse(retrievedAt))) {
    throw new Error(`Coinbase volume failed and no valid published history is available: ${failure}`);
  }
  return {
    series,
    source: { ...source, retrievedAt },
    status: {
      checkedAt,
      retrievedAt,
      failure,
      note: status?.note ?? null,
    },
  };
}
