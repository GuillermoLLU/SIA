export const COLUMNAS = {
  fl: [0, 32, 64, 4096, 2048, 4096 | 64, 8192, 32 | 4096, 0, 2048, 4096, 2048],
  pr: [1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2],
  ia: [3, 2, 1, 0, 2, 1, 1, 0, 3, 2, 0, 2],
  as: [1, 2, 1, 0, 3, 1, 2, 1, 2, 3, 1, 4],
  mo: [1, 2, 1, 2, 3, 1, 0, 2, 1, 4, 2, 1],
  sv: [1, 2, 1, 3, 1, 2, 1, 1, 2, 1, 3, 1],
  rz: [0, 1, 0, 2, 0, 0, 1, 0, 0, 0, 1, 0],
  res: [100, -1, 300, 400, -1, 600, 700, 800, 900, -1, 1100, 1200],
  esc: [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1],
};
export const MESES = [1, 1, 1, 2, 2, 2, 3, 3, 3, 3, 4, 4];
export const LADO = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1];
export const TODAS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
export const NOMBRES_DE_IA = ['Revisada OK', 'Con fallo', 'Sin revisar', 'Sin IA'];
export const NOMBRES = ['Indra', 'T-Systems'];
export const SERVICIOS = ['', 'RESTAURACION', 'USER_SERVICE_REQUEST', ''];
export const EMPRESAS = [{ company: 0 }, { company: 1 }];
export const PERSONA_Y_EQUIPO = [{ people: new Set([1]) }, { company: 0 }];
export const DOS_PERSONAS = [{ people: new Set([1]) }, { people: new Set([3]) }];
export const EQUIPO_Y_PERSONA = [{ company: 0 }, { people: new Set([3]) }];
export const SIN_MARCAS = { ...COLUMNAS, fl: COLUMNAS.fl.map(() => 0), ia: COLUMNAS.ia.map(() => 3) };
export const SETENTA = Array.from({ length: 70 }, (_, i) => i);
export const MUCHAS = {
  fl: SETENTA.map((i) => (i < 35 ? 64 : 4096)), ia: SETENTA.map((i) => (i < 35 ? 1 : 0)), as: SETENTA.map((i) => 1 + (i % 3)), mo: SETENTA.map((i) => 1 + (i % 2)),
  sv: SETENTA.map(() => 1), rz: SETENTA.map((i) => (i < 35 ? 1 : 0)), res: SETENTA.map((i) => (i < 35 ? 2000 + i : 100)), esc: SETENTA.map(() => 0), pr: SETENTA.map((i) => 1 + (i % 2)),
};
export const MESES_DE_MUCHAS = SETENTA.map((i) => (i < 35 ? 1 : 2));
export const LADO_DE_MUCHAS = SETENTA.map(() => 0);
export const MITAD_Y_MITAD = SETENTA.map((i) => (i % 2));
export const DIEZ_EN_UN_LADO = SETENTA.map((i) => (i < 10 ? 1 : 0));
export const SIN_MODULOS = { ...COLUMNAS, mo: COLUMNAS.mo.map(() => 0) };
export const TREINTA_PEOR = { ...MUCHAS, fl: SETENTA.map((i) => (i < 30 ? 64 : 4096)), ia: SETENTA.map((i) => (i < 30 ? 1 : 0)), rz: SETENTA.map((i) => (i < 30 ? 1 : 0)), res: SETENTA.map((i) => (i < 30 ? 2000 + i : 100)) };
export const MESES_DE_TREINTA = SETENTA.map((i) => (i < 30 ? 1 : 2));
export const IA_DESDE_EL_MES_DOS = { ...COLUMNAS, fl: COLUMNAS.fl.map((x, i) => (MESES[i] === 1 ? 0 : x)) };
export const PRIORIDADES = { 1: 'P1', 9: 'P9' };
