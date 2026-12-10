export const MES = 43200;
export const COLUMNAS = {
  rep: [43300, 45200, 73200, 86500, 106400, 126400, 500, 130600, 43200, 86400, 64800, 600, 700, 50000, 0, 129700],
  res: [43700, 86700, -1, 86600, 131600, -1, 43300, -1, 86400, 100000, -1, 129600, 43200, 60000, 0, -1],
  pr: [1, 2, 3, 1, 2, 4, 1, 2, 1, 2, 3, 1, 2, 3, 4, 1],
  sv: [1, 2, 1, 1, 2, 1, 3, 1, 1, 2, 1, 2, 1, 1, 2, 1],
  op: [1, 1, 2, 3, 1, 2, 1, 1, 2, 1, 1, 3, 1, 2, 1, 1],
  tj: [[0], [1, 2], [0], [1], [2], [0], [], [1], [0], [2], [1], [0], [], [1], [0], [2]],
  eR: [[30, 90], [60], [], [60], [91], [], [30], [], [], [69], [], [90], [30], [], [0], []],
  eV: [[], [31], [], [], [], [88], [], [], [30], [], [], [], [], [], [], []],
  eC: [[], [], [50], [], [], [], [], [], [], [], [], [], [], [], [], []],
};
export const ABIERTAS = [0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1];
export const LADO = [0, 0, 0, 0, 1, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0];
export const NOMBRES = ['Indra', 'T-Systems'];
export const PRIORIDADES = ['', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'PLANNING'];
export const UN_LADO = [{ company: 0 }, null];
export const EMPRESAS = [{ company: 0 }, { company: 1 }];
export const PERSONA_Y_EMPRESA = [{ people: new Set([1]) }, { company: 0 }];
export const DIA_A_DIA = { d0: 43200, d1: 43200 + 5 * 1440 };
export const HASTA_LA_FOTO = 3 * 43200;
export const SIN_DIAS_DE_CAMBIO = { rep: COLUMNAS.rep, res: COLUMNAS.res, pr: COLUMNAS.pr, sv: COLUMNAS.sv, op: COLUMNAS.op, tj: COLUMNAS.tj };
export const SIN_ENTRADAS = { d0: 100000, d1: 100000 + 2 * 1440 };
export const UN_DIA = { d0: 43200, d1: 43200 + 1440 };
export const TRESCIENTOS_DIAS = { d0: 0, d1: 300 * 1440 };
export const FOTO_LEJANA = 300 * 1440;
export const DOS_PERSONAS_EN_LA_EMPRESA = [[1, 2], [1]];
export const MAS_TIPOS = { ...COLUMNAS, sv: COLUMNAS.sv.map((x, i) => i % 6), op: COLUMNAS.op.map((x, i) => i % 9) };
export const ATENDIDA_ANTES = { C: { rep: [0, 5 * 1440, 6 * 1440 + 600], eR: [[2], [7], [7]], eV: [[], [], []], eC: [[], [], []] } };
export const ATENDIDA_DOS_VECES_EL_MISMO_DIA = { C: { rep: [0], eR: [[2]], eV: [[2]], eC: [[]] } };
export const ATENDIDA_DE_TRES_FORMAS_AL_ENTRAR = { C: { rep: [0, 1440, 2880], eR: [[0], [], []], eV: [[0], [1], []], eC: [[0], [1], [2]] } };
