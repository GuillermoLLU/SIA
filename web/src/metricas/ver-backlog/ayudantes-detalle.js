import { REABIERTA } from '../compartido/constantes-marcas.js';
import { edades, situaciones } from './ayudantes-calculos.js';
import { AYUDA_DE_MAL_ESCALADAS, AYUDA_DE_REABIERTAS, FILTRO_DE_MAL_ESCALADAS, FILTRO_DE_REABIERTAS, GRUPOS_DE_SITUACION, MAL_ESCALADA } from './constantes.js';
import { tarjeta } from './ayudantes-tarjeta.js';
import { fueraDePlazo } from './ayudantes-plazos.js';
import { filasPorTarjeta } from './ayudantes-tarjetas.js';
import { filasPorPrioridad, losQueMas } from '../compartido/ayudantes-filas.js';
import { comoFilas } from './ayudantes-filas.js';

const grupos = (m) => GRUPOS_DE_SITUACION.map(([label, sits, tip]) => ({ label, tip, test: (i) => sits.includes(m.DIMS.sit.get(i)), f: sits.map((k) => `sit:${k}`).join('|') }));

const filasDeEstado = (t, abiertas, suyas) => {
  const { m } = t, de = (cumple) => (i) => suyas(i) && cumple(i);
  return [
    { head: 'Situación', note: 'Suman las pendientes.' },
    ...grupos(m).filter((x) => abiertas.some(x.test)).map((s) => ({ ...s, test: de(s.test) })),
    { head: 'A vigilar', note: 'Dentro de las pendientes.' },
    { label: 'Fuera de plazo', tip: 'Sin iniciar: nunca han pasado a En curso y ya superan su SLA.', test: de(fueraDePlazo(m)), f: 'sl:4' },
    { label: 'Sin tocar', tip: 'En Asignada y sin ningún movimiento desde que se abrieron: nadie las ha mirado.', test: de((i) => m.DIMS.sit.get(i) === 1), f: 'sit:1' },
    { label: 'Escaladas', tip: 'Han estado en Pendiente de un tercero.', test: de(t.escd), f: 'es:1' },
    { label: 'Mal escaladas', tip: AYUDA_DE_MAL_ESCALADAS, test: de((i) => (m.C.fl[i] & MAL_ESCALADA) !== 0), f: FILTRO_DE_MAL_ESCALADAS },
    { label: 'Reabiertas', tip: AYUDA_DE_REABIERTAS, test: de((i) => (m.C.fl[i] & REABIERTA) !== 0), f: FILTRO_DE_REABIERTAS },
    { label: 'PRIO', test: de((i) => t.m.DIMS.tj.get(i).includes(2)), f: 'tj:2' },
    { label: 'Críticas', test: de((i) => m.C.pr[i] === m.CRIT), f: `pr:${m.CRIT}` },
  ];
};

const tablas = (t, hoy, suyas) => {
  const { m } = t, { matrix } = t.ch, abiertas = hoy.filter((i) => m.OPEN[i] && suyas(i)), sit = situaciones(m).filter((x) => abiertas.some(x.test)), edad = edades(m);
  const prioridadYTarjeta = [{ head: 'Prioridad' }, ...comoFilas(filasPorPrioridad(t.m)), { head: 'Tarjeta', note: 'Una PRIO cuenta también en su SGA o SISU.' }, ...comoFilas(filasPorTarjeta(m))];
  const modulos = losQueMas(t.m, 'mo', abiertas, 12), escaladas = abiertas.filter((i) => m.C.vt[i] > 0), st = { total: true, foot: { label: 'Pendientes', test: suyas } };
  return [
    tarjeta(t, 'En qué situación está y desde cuándo', matrix(filasDeEstado(t, abiertas, suyas), edad, abiertas, { ...st, mttr: true, share: true, of: abiertas.length, corner: 'Antigüedad →' }),
      { span: 's6', sub: 'Las situaciones suman las pendientes. Debajo, lo que conviene vigilar dentro de ellas. Clic en una celda para filtrar.' }),
    tarjeta(t, 'Por prioridad y tarjeta', matrix(prioridadYTarjeta, sit, abiertas, { ...st, corner: 'Situación →' }), { span: 's6', sub: 'En qué situación está lo pendiente de cada prioridad y tarjeta.' }),
    tarjeta(t, 'Por módulo: en qué situación', matrix(modulos, sit, abiertas, { ...st, corner: 'Módulo · situación →' }), { span: 's6', sub: 'Los 12 módulos con más pendientes; «Resto», los demás. Clic en una celda para filtrar.' }),
    tarjeta(t, 'Por módulo: desde cuándo', matrix(modulos, edad, abiertas, { ...st, mttr: true, corner: 'Módulo · antigüedad →' }), { span: 's6', sub: 'Los mismos módulos, por lo que lleva abierto lo suyo.' }),
    tarjeta(t, 'Escaladas: a quién y desde cuándo', escaladas.length ? matrix(losQueMas(t.m, 'vp', escaladas, 10), edad, escaladas, { total: true, mttr: true, foot: { label: 'Escaladas', test: () => true }, corner: 'Proyecto Jira · antigüedad →' }) : '<p class="mt-mut mt-small">Nada escalado.</p>',
      { span: 's6', sub: 'Lo pendiente con ticket de tercero, por el proyecto Jira al que se escaló; «(sin clave Jira)», las de un ticket que no es de Jira. Clic en una celda para filtrar.' }),
    tarjeta(t, 'Por centro: desde cuándo', matrix(losQueMas(t.m, 'ce', abiertas, 10), edad, abiertas, { ...st, mttr: true, corner: 'Centro · antigüedad →' }), { span: 's6', sub: 'Los 10 centros con más pendientes; «Resto», los demás.' })];
};

export const loPendiente = (t, hoy) => {
  const { m } = t, suyas = (i) => m.SIDE[i] < 2;
  m.S.wideKeep = (i) => m.OPEN[i] && suyas(i);
  m.S.wideNow = true;
  try {
    return tablas(t, hoy, suyas);
  } finally {
    m.S.wideKeep = null;
    m.S.wideNow = false;
  }
};
