import { duracion, enPorcentaje } from '../compartido/ayudantes-formato.js';
import { porVolumen } from './ayudantes-formato.js';

export const PARES = {
  vol: ['Recibidas', (x) => x.vol, porVolumen, null, 'Incidencias recibidas.'],
  ia: ['Con IA', (x) => x.iaVol, porVolumen, null, 'Incidencias con alguna marca de IA.'],
  share: ['% con IA', (x) => (x.n ? x.share : null), (v) => enPorcentaje(v, 1), 'high', 'De lo recibido, lo que tiene alguna marca de IA.', (x) => x.n],
  ok: ['Revisadas OK', (x) => x.okShare, (v) => enPorcentaje(v), 'high', 'De las de IA, con revisión humana OK y sin fallo.', (x) => x.ia],
  fail: ['Con fallo', (x) => x.failShare, (v) => enPorcentaje(v), 'low', 'De las de IA, con alguna marca de fallo o de revisión no OK.', (x) => x.ia],
  avg: ['Media con IA', (x) => x.avg, duracion, 'low', 'De las resueltas con IA, de la apertura a la resolución.', (x) => x.r.resolved],
  part: ['% de su IA', (x) => x.part, (v) => enPorcentaje(v), null, 'De todas las incidencias con IA de cada uno, las de esta fila.'],
};
export const COMO_SALE = [['Resueltas', (x) => x.r.resolved / x.H, porVolumen, null, ''], ['Media', (x) => (x.r.resolved ? x.r.avg : null), duracion, 'low', 'De la apertura a la resolución.'],
  ['En < 24 h', (x) => (x.r.resolved ? x.r.d1 : null), (v) => enPorcentaje(v), 'high', ''], ['Reabiertas', (x) => (x.r.n ? x.r.reop : null), (v) => enPorcentaje(v, 1), 'low', 'Volvieron de Resuelta a abierta.'],
  ['Escaladas', (x) => (x.r.n ? x.r.vend : null), (v) => enPorcentaje(v), null, 'Han estado en Pendiente de un tercero.']];
