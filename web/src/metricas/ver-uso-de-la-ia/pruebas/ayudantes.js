import { crearPestanaUsoDeLaIa } from '../ver-uso-de-la-ia.js';
import { COLUMNAS, LADO, MESES, NOMBRES, NOMBRES_DE_IA, PRIORIDADES, SERVICIOS, TODAS } from './constantes.js';

const agrupar = (C) => (dim, filas, conFilas) => {
  const grupos = new Map();
  for (const i of filas) {
    if (!grupos.has(C[dim][i])) grupos.set(C[dim][i], { k: C[dim][i], n: 0, rows: conFilas ? [] : null });
    grupos.get(C[dim][i]).n++;
    grupos.get(C[dim][i]).rows?.push(i);
  }
  return [...grupos.values()].sort((a, b) => b.n - a.n);
};

const cifrasDe = (C) => (filas) => {
  const resueltas = filas.filter((i) => C.res[i] >= 0);
  return { n: filas.length, resolved: resueltas.length, avg: resueltas.length ? resueltas.reduce((s, i) => s + C.res[i], 0) / resueltas.length : null, d1: resueltas.length ? resueltas.filter((i) => C.res[i] < 500).length / resueltas.length : null, reop: filas.length ? filas.filter((i) => C.rz[i] === 1).length / filas.length : null, vend: filas.length ? filas.filter((i) => C.esc[i]).length / filas.length : null };
};

const modeloDePrueba = ({ lados = [{ company: 0 }, null], porCabeza = false, columnas = COLUMNAS, meses = MESES, lado = LADO } = {}) => {
  const m = {
    C: columnas, DI: { svc: SERVICIOS, prio: PRIORIDADES }, PRIOS: [1, 9], LASTM: 4, NAMES: () => NOMBRES, MONTH: meses, S: { sides: lados, from: 1, to: 4 },
    CMP: () => lados[1] !== null, perHead: () => porCabeza, heads: (k) => new Set(k ? [1] : [1, 2, 3]),
    fullMonth: (k) => k < 4, monthName: (k) => `mes ${k}`,
    bySide: (filas) => [filas.filter((i) => lado[i] === 0), filas.filter((i) => lado[i] === 1), []],
    stats: cifrasDe(columnas), group: agrupar(columnas),
    DIMS: {
      ia: { get: (i) => columnas.ia[i], label: (k) => NOMBRES_DE_IA[k] },
      as: { get: (i) => columnas.as[i], label: (k) => `Persona ${k}` }, mo: { get: (i) => columnas.mo[i], label: (k) => `Módulo ${k}` }, sv: { label: (k) => `Servicio ${k}` },
    },
  };
  return m;
};

const herramientasDePrueba = (m) => ({
  m,
  ch: {
    card: (titulo, cuerpo, o) => `<card «${titulo}» ${o.span} sub=«${o.sub ?? ''}»>${cuerpo}</card>`,
    kpis: (...partes) => `<kpis>${partes.join('')}</kpis>`,
    kpiCo: (nombre, cifras, formato, o) => `<kpi «${nombre}» ${cifras.map((c) => `${formato(c)}·${o.val(c)}`).join(' ')} mejor=${o.better ?? ''} «${o.note}» ${o.names ?? ''}>`,
    scorecard: (dim, grupos, o) => { const ficha = {}, vacia = {}; o.extra(ficha, TODAS); o.extra(vacia, []); return `<ficha ${dim} ${o.id} ${grupos.map(([g, c]) => `${g}:${c}`).join(';')} ${o.refLabel} ${o.title} saltos=${[0, 1].filter(o.skip)} orden=${o.sort} ${JSON.stringify(ficha)} ${JSON.stringify(vacia)}>`; },
  },
  name: (k) => NOMBRES[k],
  grid: (...partes) => `<grid>${partes.join('')}</grid>`,
  ask: (pestana) => `<ask ${pestana}>`,
  noK: (k) => k === 0,
  heads: () => [3, 1],
  wide: (filas, claves) => { m.ancho = [...(m.ancho ?? []), claves.join(',')]; return filas; },
  focusCls: (filtro) => `foco-${filtro}`,
  escd: (i) => m.C.esc[i] === 1,
  solved: (i) => m.C.res[i] >= 0,
});

export const pintar = (opciones = {}, filas = TODAS) => {
  const m = modeloDePrueba(opciones);
  return { m, html: crearPestanaUsoDeLaIa(herramientasDePrueba(m))(filas) };
};
