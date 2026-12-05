import { enPorcentaje } from '../ayudantes-formato.js';

export const MODELO_A_B = { perHead: () => false, NAMES: () => ['a', 'b'] };
export const MODELO_DE_EMPRESAS = { perHead: () => false, NAMES: () => ['Indra', 'T-Systems'] };
export const PARTE = ['% OK', (x) => x.v, (v) => enPorcentaje(v), 'high', 'nota', (x) => x.n];
export const AVISO = ['De antes', (x) => x.v, (v) => enPorcentaje(v), 'warn'];
export const TRES_PARTES = [PARTE, PARTE, PARTE];
export const UNA_FILA = [{ label: 'x', x: [{ v: 1, n: 1 }, { v: 1, n: 1 }] }];
export const COLUMNAS_ENTERAS = [PARTE, ['Media', (x) => x.v, (v, x) => `${v} de ${x.n}`, 'low'], AVISO, ['Con base y sin ayuda', (x) => x.v, String, 'high', '', (x) => x.n]];
export const FILAS_SUELTAS = [{ label: 'Igual a la vista', x: [{ v: 0.5, n: 20, resolved: 20 }, { v: 0.5, n: 30, resolved: 20 }] }, { label: 'Suelta', x: [{ v: 0.2, n: 40, resolved: 20 }, { v: 0.6, n: 40, resolved: 20 }], cls: 'mt-tot', attrs: 'data-f="x:1"' }];
export const FILAS_EN_BLOQUE = [{ head: 'Bloque', note: 'su nota', rows: FILAS_SUELTAS }, FILAS_SUELTAS[1]];
export const GRUPOS = [['Primero', 2], ['Segundo', 1]];
