import { enPorcentaje } from '../ayudantes-formato.js';

export const MODELO_A_B = { perHead: () => false, NAMES: () => ['a', 'b'] };
export const MODELO_DE_EMPRESAS = { perHead: () => false, NAMES: () => ['Indra', 'T-Systems'] };
export const PARTE = ['% OK', (x) => x.v, (v) => enPorcentaje(v), 'high', 'nota', (x) => x.n];
export const AVISO = ['De antes', (x) => x.v, (v) => enPorcentaje(v), 'warn'];
export const TRES_PARTES = [PARTE, PARTE, PARTE];
export const UNA_FILA = [{ label: 'x', x: [{ v: 1, n: 1 }, { v: 1, n: 1 }] }];
