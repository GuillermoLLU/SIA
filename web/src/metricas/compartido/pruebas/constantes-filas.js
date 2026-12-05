export const MODELO_DE_FILAS = {
  PRIOS: [1, 2], DI: { prio: ['', 'CRITICAL', 'HIGH'] }, C: { pr: [1, 2, 2, 1, 2], mo: [3, 3, 4, 5, 3] }, S: { from: 1, to: 3 }, LASTM: 3, MONTH: [1, 2, 3, 3, 2],
  monthName: (k) => `mes ${k}`, widen: (filas, dims) => (dims[0] === 'mo' ? [...new Set([...filas, 4])] : filas),
  DIMS: { tj: { get: (i) => [[0], [1], [0, 2], [3], []][i] }, mo: { get: (i) => [3, 3, 4, 5, 3][i], label: (k) => `módulo ${k}` } },
  group: (dim, filas) => [3, 4, 5].map((k) => ({ k, n: filas.filter((i) => [3, 3, 4, 5, 3][i] === k).length })).filter((x) => x.n).sort((a, b) => b.n - a.n),
};
export const SIN_LA_ULTIMA = [0, 1, 2, 3];
