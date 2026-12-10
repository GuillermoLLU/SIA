export const modeloDeSistemas = (comparando, elegidos) => ({
  CMP: () => comparando, S: { f: elegidos ? { ss: new Set(elegidos) } : {} },
  DIMS: { ss: { get: (i) => i % 2, label: (k) => ['SISU', 'SGA'][k] } },
});
