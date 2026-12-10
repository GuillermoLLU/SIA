// Los umbrales con que las Métricas juzgan una cifra (sin DOM ni datos): cada
// número, en un solo sitio, para que todas las pestañas digan lo mismo.

// Variación de los últimos 90 días frente a los 90 anteriores: null si los dos tramos tienen menos de
// DELTA_MIN issues (no dice nada); si no, la proporción (+1 = el doble) y si sube o baja más de un 10 %.
const DELTA_MIN = 15, DELTA_FLAT = 0.1;
export const trendDelta = ({ now, prev }) => {
  if (prev < DELTA_MIN && now < DELTA_MIN) return null;
  const d = prev ? (now - prev) / prev : 1;
  return { d, dir: d > DELTA_FLAT ? 'up' : d < -DELTA_FLAT ? 'down' : 'flat' };
};

export const shadeSoft = (v, max) => (v ? Math.round(8 + 92 * Math.pow(v / max, 0.6)) : 0);
