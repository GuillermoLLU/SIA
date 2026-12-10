export const LUNES = Date.UTC(2026, 0, 5);
export const HORA = 60;
export const DIA = 1440;
export const TRAMOS_AL_LIMITE = [
  { rep: 0, res: 1000, fa: 100, aPv: 300, aPc: 200 }, { rep: 0, res: 500 }, { rep: 0, open: 1, lm: 8000, fa: 50, aPc: 1000, sit: 4 }, { rep: 0, open: 1, lm: 9000, fa: 50, sit: 3 },
  { rep: 0 }, { rep: 0, res: 100, fa: 200 }, { rep: 0, res: 100, fa: 0 }, { rep: 500, res: 100 }, { rep: 0, open: 1, fa: 10, sit: 3 }, { rep: 0, open: 1, lm: 5, fa: 10, sit: 4 },
  { rep: 0, open: 1, lm: 12000, fa: 10, sit: 4 }, { rep: 0, res: 100, fa: 50, aPv: 80 }, { rep: 0, res: 100, fa: 50, aPv: 20, aPc: 40 }, { rep: 0, res: 1000, lm: 500, fa: 10, sit: 3 },
  { rep: 0, res: 100, fa: 100 }, { rep: 0, open: 1, lm: 9000, fa: 50, sit: 0 }, { rep: 0, open: 1, lm: 0, fa: 10, sit: 4 }, { rep: 0, res: 0 },
];
export const ANTIGUAS = [{ rep: 0, res: 1000, ip: 100 }, { rep: 0, res: 1000, ip: 100 }, { rep: 0, res: 1000, ip: -1 }];
export const COLUMNAS_ANTIGUAS = { fa: undefined, aPv: undefined, aPc: undefined, tPv: [300, 0, 0], tPc: [200] };
export const DE_SISU = [{ rep: 6 * HORA, res: 12 * HORA, fa: 2 * HORA, aPv: 60, aPc: 60, ss: 0 }, { rep: 4 * DIA + 21 * HORA, res: 5 * DIA + 14 * HORA, fa: 13 * HORA, ss: 0 }, { rep: 4 * DIA + 21 * HORA, res: 5 * DIA + 14 * HORA, fa: 13 * HORA }];
export const CIFRAS = [
  { rep: 0, res: 100, fa: 10 }, { rep: 0, res: 1000, fa: 500, aPc: 300 }, { rep: 0, res: 300, fa: 20 }, { rep: 5 * DIA, open: 1, lm: 5 * DIA, fa: 60, sit: 3 }, { rep: DIA + 30 }, { rep: 8 * DIA },
];
export const SEMANA = [...Array(10).fill({ rep: 60 }), ...Array(5).fill({ rep: DIA + 60 }), ...Array(3).fill({ rep: 5 * DIA + 23 * 60 }), { rep: -60 }, { rep: 7 * DIA }];
export const CORONA = [{ rep: 10, open: 1 }, { rep: DIA, open: 1 }, { rep: 10, res: 50 }, { rep: 10, res: DIA }, { rep: 10, res: 5 }, { rep: 10, res: 60 }, { rep: 10, res: 20 }, { rep: 0, res: 10 }];
export const ESTADOS_DE_PRUEBA = [{ sit: 0, age: 0, pr: 1, k3: 3 }, { sit: 1, age: 2, pr: 2, k3: 1 }, { sit: 2, age: 4, pr: 2, k3: 3 }, { sit: 6, age: 4, pr: 3, k3: 2 }, { sit: 4, age: 0, pr: 9, k3: 1 }, { sit: 4, age: 2, pr: 1, k3: 3 }];
export const TRECE_TIPOS = Array.from({ length: 14 }, (_, k) => ({ k3: k % 13 }));
export const BARRAS = [[0, { n: 3, tatt: 10, tan: 20, tesc: 0, tpc: 5, mttr: 35, med: { tatt: 8, tan: 0, tesc: null, tpc: 5, mttr: 30 }, medN: { tatt: 3 } }, { n: 1, tatt: 0, tan: 0, tesc: 0, tpc: 0, mttr: null, med: { mttr: null }, medN: {} }],
  [1, { n: 2, tatt: 40, tan: 0, tesc: 0, tpc: 0, mttr: 40, med: { tatt: 40, mttr: 50 }, medN: {} }, { n: 2, tatt: 1, tan: 2, tesc: 3, tpc: 4, mttr: 10, med: { tesc: 3, mttr: 12 }, medN: {} }]];
