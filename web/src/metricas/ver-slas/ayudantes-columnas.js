import { duracion, enEspanol, enPorcentaje, numero } from '../compartido/ayudantes-formato.js';
import { COLUMNAS_DE_CALIDAD, SIN_DESCRIPCION, TODAS } from './constantes-columnas.js';
import { FUERA_DE_SLA, HASTA_EN_CURSO, TODAS_LAS_PRIORIDADES } from './constantes.js';

const dentroDelSla = (m, p) => [enEspanol(m.DI.prio[p]), (s) => s.byP[p], (v) => enPorcentaje(v), 'high', m.slaLabel(p)];

export const columnasDelMes = (m) => [
  ['Volumen', [['Incidencias', (s) => s.n, numero, null, '']]],
  ['Dentro del SLA', [...m.PRIOS.map((p) => dentroDelSla(m, p)), TODAS]],
  ['Fuera de SLA', [['Incidencias', (s) => s.slaKo, numero, null, FUERA_DE_SLA], ['Media hasta En curso', (s) => s.ip, duracion, 'low', HASTA_EN_CURSO]]],
];

export const columnasPorTurno = (m) => [
  ['Volumen', [['Incidencias', (x) => x.n, numero, null, '']]],
  ['Dentro del SLA', [...m.PRIOS.slice(0, 2).map((p) => dentroDelSla(m, p)), TODAS]],
  ['Hasta En curso', [['Media', (x) => x.ip, duracion, 'low', HASTA_EN_CURSO], ['En su turno', (x) => x.inShift, (v) => enPorcentaje(v), 'high', 'De las empezadas, las que pasaron a En curso en el mismo turno en que entraron.']]],
];

const filasDeLaDimension = (m, dim, claves) => claves.map((k) => [m.DIMS[dim].label(k), (i) => m.DIMS[dim].get(i) === k, `${dim}:${k}`]);

export const filasPorTurno = (m) => [['Turno', 'Por la hora de apertura.', filasDeLaDimension(m, 'tu', [0, 1, 2])], ['Días', '', filasDeLaDimension(m, 'we', [0, 1])]];

export const columnasDeSla = (m) => [['Dentro del SLA (altas)', (s) => s.byP[m.PRIOS[1]], (v) => enPorcentaje(v), 'high', m.slaLabel(m.PRIOS[1]), (s) => s.nP[m.PRIOS[1]]],
  ['Dentro del SLA (todas)', (s) => s.sla, (v) => enPorcentaje(v), 'high', TODAS_LAS_PRIORIDADES],
  ['Media hasta En curso', (s) => s.ip, duracion, 'low', HASTA_EN_CURSO]];

export const columnasDeCalidad = (empresas) => COLUMNAS_DE_CALIDAD.flatMap(([, d]) => d).filter((d) => !empresas || d[5] !== SIN_DESCRIPCION).map((d) => d.slice(0, 5));
