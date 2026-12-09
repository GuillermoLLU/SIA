const partes = (v) => String(v).split('.').map((x) => Number(x) || 0);

export const isNewer = (a, b) => {
  const pa = partes(a), pb = partes(b);
  return ([0, 1, 2].map((i) => (pa[i] ?? 0) - (pb[i] ?? 0)).find((x) => x !== 0) ?? 0) > 0;
};

export const versionInfo = (current, latest) => ({
  current,
  latest: latest?.version || null,
  url: latest?.url || null,
  notes: latest?.notes || '',
  updateAvailable: !!(latest && isNewer(latest.version, current)),
});
