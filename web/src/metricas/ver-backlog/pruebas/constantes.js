export const MES = 43200;
export const COLUMNAS = {
  id: [11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22],
  rep: [50000, 60000, 70000, 90000, 100000, 108400, 120000, 126400, 47000, 52000, 95000, 118000],
  ip: [-1, -1, 0, -1, 3, -1, -1, -1, 4, -1, -1, -1],
  res: [55000, -1, -1, -1, 104000, -1, -1, -1, 47500, -1, -1, -1],
  lm: [55000, 122800, 128000, 90000, 104000, 110000, 129000, 126000, 47500, 52000, 95000, 129500],
  pr: [1, 2, 1, 3, 2, 1, 4, 2, 1, 2, 3, 1],
  fl: [0, 2097152, 512, 0, 0, 512 | 2097152, 0, 0, 0, 0, 0, 0],
  as: [1, 2, 1, 0, 2, 1, 3, 1, 2, 4, 4, 4],
  st: [3, 0, 1, 2, 3, 2, 0, 2, 3, 1, 0, 2],
  vt: [0, 0, 1, 2, 0, 0, 0, 1, 0, 0, 3, 0],
  su: ['Uno - primero', 'Dos', 'Tres - tercero', 'Cuatro', 'Cinco', 'Seis - sexto', 'Siete', 'Ocho', 'Nueve', 'Diez', 'Once', 'Doce'],
  sit: [0, 1, 0, 3, 0, 4, 2, 3, 0, 1, 0, 3],
  age: [0, 4, 3, 2, 0, 2, 1, 1, 0, 4, 2, 1],
  ss: [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
  tj: [[0], [2], [1], [0, 2], [1], [0], [2], [1], [0], [1], [2], [0]],
  mo: [1, 2, 1, 3, 1, 2, 1, 2, 3, 1, 2, 1],
  ce: [1, 1, 2, 1, 2, 1, 1, 2, 1, 2, 1, 1],
  vp: [0, 0, 1, 2, 0, 0, 0, 1, 0, 0, 3, 0],
  ab: [0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1],
};
export const PLAZOS = [-1, 12000, 5000, -1, -1];
export const LADO = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 2];
export const NOMBRES = ['Indra', 'T-Systems'];
export const PERSONAS = ['', 'Ana', 'Beto', 'Ciro', 'Dora'];
export const ESTADOS = ['ASSIGNED', 'IN_PROGRESS', 'PENDING', 'RESOLVED'];
export const UN_LADO = [{ company: 0 }, null];
export const EMPRESAS = [{ company: 0 }, { company: 1 }];
export const SIN_ABIERTAS = { ...COLUMNAS, ab: COLUMNAS.ab.map(() => 0) };
export const CON_OTRO_MOTIVO = { ...COLUMNAS, sit: COLUMNAS.sit.map((s, i) => (i === 3 ? 5 : s)) };
export const SIN_ESCALADAS = { ...COLUMNAS, vt: COLUMNAS.vt.map(() => 0) };
export const SIN_ULTIMO_CAMBIO = { ...COLUMNAS, lm: undefined };
export const AL_LIMITE = {
  ...COLUMNAS,
  rep: [1000, 85860, 87000, 88000, 89000, 2000, 3000, 4000, 47000, 50000, 60000, 70000],
  res: [40000, -1, -1, 88500, -1, 30000, 35000, 4100, 47100, 51000, 60500, -1],
  ss: [0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1],
  ab: [0, 1, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1],
};
export const PRIORIDADES = ['', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'];
