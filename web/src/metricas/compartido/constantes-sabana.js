import { comoTitulo, duracion, enEspanol } from './ayudantes-formato.js';
import { abiertaEl, idDeLaIncidencia } from './ayudantes-sabana.js';

export const COLUMNAS_DE_LA_SABANA = [
  ['Incidencia', (m, i) => idDeLaIncidencia(m.C.id[i])],
  ['Abierta', (m, i) => abiertaEl(m, m.C.rep[i]), undefined, (m, i) => m.C.rep[i]],
  ['Título', (m, i) => m.C.su[i]],
  ['Prioridad', (m, i) => enEspanol(m.DI.prio[m.C.pr[i]])],
  ['Estado', (m, i) => `${enEspanol(m.DI.status[m.C.st[i]])}${m.C.rs[i] ? ` · ${comoTitulo(m.DI.reason[m.C.rs[i]])}` : ''}`],
  ['Responsable', (m, i) => (m.C.as[i] ? m.DIMS.as.label(m.C.as[i]) : '')],
  ['Centro', (m, i) => m.DIMS.ce.label(m.C.ce[i])],
  ['Módulo', (m, i) => m.DIMS.mo.label(m.C.mo[i])],
  ['SISU o SGA', (m, i) => m.DIMS.ss.label(m.DIMS.ss.get(i))],
  ['Antigüedad', (m, i) => duracion(m.SNAP - m.C.rep[i]), 'num', (m, i) => m.SNAP - m.C.rep[i]],
  ['Vendor Ticket Number', (m, i) => m.DI.vtext?.[m.C.vn?.[i]] ?? ''],
];
