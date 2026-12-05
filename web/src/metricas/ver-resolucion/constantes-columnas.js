import { decimal, duracion, enPorcentaje, numero } from '../compartido/ayudantes-formato.js';

export const MES_A_MES = [
  ['Volumen', [['Resueltas', 'a', (s) => s.resolved, numero, null, 'De las recibidas ese mes, las ya resueltas.'],
    ['% escaladas', 'a', (s) => s.escShare, (v) => enPorcentaje(v), null, 'De las resueltas, las que han estado en Pendiente de un tercero.']]],
  ['Media de resolución', [['Todas', 'a', (s) => s.avg, duracion, 'low', 'De la apertura a la resolución.'], ['Sin escalar', 'n', (s) => s.avg, duracion, 'low', ''], ['Escaladas', 'e', (s) => s.avg, duracion, 'low', '']]],
  ['Resueltas en < 24 h', [['Sin escalar', 'n', (s) => s.d1, (v) => enPorcentaje(v), 'high', ''], ['Escaladas', 'e', (s) => s.d1, (v) => enPorcentaje(v), 'high', '']]],
  ['Más de 168 h', [['Sin escalar', 'n', (s) => s.w7, (v) => enPorcentaje(v), 'low', ''], ['Escaladas', 'e', (s) => s.w7, (v) => enPorcentaje(v), 'low', '']]],
];
export const COLUMNA_DE_RESUELTAS = ['Resueltas', (s) => s.vol, (v, s) => (s.H > 1 ? decimal(v) : numero(v)), null, ''];
export const COLUMNAS_DE_RESOLUCION = [
  ['MTTR', (s) => (s.resolved ? s.avg : null), duracion, 'low', 'De la apertura a la resolución, de media.'],
  ['En < 24 h', (s) => (s.resolved ? s.d1 : null), (v) => enPorcentaje(v), 'high', 'De las resueltas, las resueltas en menos de 24 horas.'],
];
export const DATOS_DEL_MES = MES_A_MES.flatMap(([, d]) => d);
export const PRIMEROS_DEL_MES = new Set(MES_A_MES.map(([, d]) => d[0]));
