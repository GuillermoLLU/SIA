export const PERIODO_CON_UNA_DE_ANTES = { SNAP: 1000, OPEN: [0, 1, 0, 0, 1], C: { rep: [0, 600, 0, 0, -5000], res: [100, -1, 700, -1, -1] } };
export const TRES_ESCALADAS = { SNAP: 1000, OPEN: [0, 0, 0], C: { rep: [0, 100, 200], res: [300, 500, 500], the: [60, -2, -1], tes: [120, 240, -1], tsr: [30, -1, 90], fl: [0, 0, 0] } };
export const CERRADA_CON_EL_JIRA_ABIERTO = { SNAP: 1000, OPEN: [0, 0], C: { rep: [100, 0], res: [200, 10], the: [50, 5], tes: [-1, -1], tsr: [-1, -1], fl: [524288, 0] } };
export const JIRA_RESUELTO_DESPUES = { SNAP: 1000, OPEN: [0], C: { rep: [0], res: [300], the: [60], tes: [500], tsr: [-1], fl: [0] } };
export const ABIERTAS_EN_REMEDY = { SNAP: 1000, OPEN: [1, 1, 1], C: { rep: [100, 200, 300], res: [-1, -1, -1], the: [50, 20, -1], tes: [-1, 30, -1], tsr: [-1, -1, -1], fl: [0, 0, 0] } };
export const SIN_JIRA = { SNAP: 1000, OPEN: [0], C: { rep: [0], res: [10], the: [-1], tes: [-1], tsr: [-1], fl: [0] } };
export const PROYECTOS = {
  C: { vp: [1, 1, 1, 2, 2, 3, 4], rep: [0, 0, 0, 0, 0, 0, 0], res: [60, 60, 60, 60, 60, 60, 60], the: [10, 10, 10, 20, 20, 30, 40], tes: [-1, -1, -1, 100, 100, 100, 100], tsr: [-1, -1, -1, -1, -1, -1, -1], fl: [0, 0, 0, 0, 0, 0, 0] },
  OPEN: [0, 0, 0, 0, 0, 0, 0], SNAP: 100, DIMS: { vp: { label: (k) => `P${k}` } },
  group: (_, filas) => [1, 2, 3, 4, 0].map((k) => ({ k, n: filas.filter((i) => [1, 1, 1, 2, 2, 3, 4][i] === k).length, rows: filas.filter((i) => [1, 1, 1, 2, 2, 3, 4][i] === k) })).filter((g) => g.n),
};
export const TODOS_LOS_PROYECTOS = [0, 1, 2, 3, 4, 5, 6];
export const TESC_AL_LIMITE = {
  SNAP: 1000, OPEN: [0, 1, 1, 1, 0, 0, 0, 0, 1],
  C: { rep: [0, 0, 900, 0, 0, 0, 0, 0, 0], res: [100, -1, -1, 50, 0, 50, 100, 100, -1], the: [10, 0, 200, 10, 5, 100, -1, 10, 10], tes: [0, -1, -1, 500, 100, 200, 500, -1, 0], tsr: [-1, -1, -1, -1, -1, -1, -1, -1, -1], fl: [0, 0, 0, 0, 0, 0, 0, 1, 0] },
};
