export const LUNES = Date.UTC(2026, 0, 5);
export const HORA = 60;
export const DIA = 1440;
export const CARRY = [
  { rep: 9 * 60, ip: 3 * 60 }, { rep: 13 * 60, ip: 105 }, { rep: 13 * 60, ip: 4 * 60 }, { rep: 20 * 60, ip: 12 * 60 }, { rep: 5 * 1440 + 10 * 60, ip: 46 * 60 }, { rep: 9 * 60 }, { rep: 9 * 60, ip: 3 * 1440 }, { rep: 20 * 60, ip: 20 * 60 }, { rep: 9 * 60, ip: 0 }, { rep: 9 * 60, ip: 6 * 60 }, { rep: 9 * 60, ip: 13 * 60 },
];
export const TRABAJO = [{ rep: 9 * 60, ip: 60, res: 3 * 60, as: 1 }, { rep: 9 * 60, ip: 2 * 60, res: 4 * 60, as: 1 }, { rep: 9 * 60, ip: 2 * 60, as: 2 }, { rep: 9 * 60, ip: 30, res: 100, as: 3, open: 1 }];
export const MARCO = { W: 100, H: 50, L: 10, R: 10, T: 5, B: 5 };
export const TIPOS = [0, 1, 1, 3, 5, 2];
export const TRABAJO_POR_TIPO = [0, 1, 2, 3, 4, 5].map((k) => ({ turns: k, resolved: 2 * k, people: k ? 1.5 : null, perPerson: k ? 2 : null }));
export const LADOS_CON_UNA_PERSONA = [{ people: new Set([4]) }, { company: 0 }];
export const LADOS_CON_DOS_PERSONAS = [{ people: new Set([4, 5]) }, null];
export const COLUMNAS_DE_PRUEBA = [['Entran'], ['Personas activas'], ['Acciones por persona']];
export const CIFRAS = [{ rep: 9 * 60, ip: 60, res: 12 * 60 }, { rep: 13 * 60, ip: 180, res: 1440 + 10 * 60 }, { rep: 9 * 60, ip: 30, open: 1 }];
export const INSTANTES = [9 * 60, 9 * 60 + 30, 2 * 1440 + 23 * 60, null];
export const COLUMNA_DE_PRUEBA = [, (s) => `${s.n} incidencias`];
export const TRABAJO_DE_DOS_DIAS = [
  { rep: 9 * 60, ip: 0, res: 10 * 60, as: 1 }, { rep: 9 * 60, ip: 60, as: 1 }, { rep: 9 * 60, ip: 30, as: 2 }, { rep: 9 * 60, ip: 40, as: 2 }, { rep: 9 * 60, ip: 50, as: 2 },
  { rep: 1440 + 9 * 60, ip: 10, res: 1440 + 11 * 60, as: 3 }, { rep: 1440 + 9 * 60, ip: 20, res: 1440 + 12 * 60, as: 3 }, { rep: 0, res: 0, as: 4 }, { rep: 15 * 60, ip: 10, as: 5 }, { rep: 2 * 1440 + 9 * 60, ip: 10, as: 6 },
];
export const CIFRAS_AL_LIMITE = [{ rep: 9 * 60, ip: 6 * 60 }, { rep: 0, ip: 0, res: 0 }, { rep: 10 * 60, ip: 30, res: 11 * 60, open: 1 }];
