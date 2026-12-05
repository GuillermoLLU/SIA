import { ABIERTAS, COLUMNAS, LADO, NOMBRES, PRUEBA_DE_SALTOS, TODAS } from './constantes.js';

const agrupar = (C) => (dim, filas, conFilas) => {
  const grupos = new Map();
  for (const i of filas) {
    if (!grupos.has(C[dim][i])) grupos.set(C[dim][i], { k: C[dim][i], n: 0, rows: conFilas ? [] : null });
    grupos.get(C[dim][i]).n++;
    grupos.get(C[dim][i]).rows?.push(i);
  }
  return [...grupos.values()].sort((a, b) => b.n - a.n);
};

const saltos = (saltar) => (saltar ? PRUEBA_DE_SALTOS.filter(saltar).join(',') : '-');

export const modeloDePrueba = ({ lados = [{ company: 0 }, null], porCabeza = false, columnas = COLUMNAS, abiertas = ABIERTAS, filas = TODAS, lado = LADO } = {}) => {
  const pasos = [];
  const m = {
    BASE: Date.UTC(2026, 0, 1), MIN_D: 0, END_D: 9000, PRIOS: [1, 2], OPEN: abiertas, C: columnas, pasos,
    S: { sides: lados, d0: 1440, d1: 2880, wideKeep: null },
    DIMS: { as: { label: (k) => `Persona ${k}` }, mo: { get: (i) => columnas.mo[i], label: (k) => `Módulo ${k}` }, ce: { get: (i) => columnas.ce[i], label: (k) => `Centro ${k}` }, tp: { get: (i) => columnas.tp[i], label: (k) => `Tema ${k}` } },
    NAMES: () => NOMBRES, heads: () => new Set([7]), bySide: (l) => [0, 1, 2].map((k) => l.filter((i) => lado[i] === k)), widen: (l) => l,
    CMP: () => lados[1] !== null, perHead: () => porCabeza,
    isSel: (dim, k) => (dim === 'mo' && k === 1) || (dim === 'as' && k === 8),
    rows: (dim = '') => { pasos.push(`filas ${dim} ${m.S.wideKeep ? [0, 1].map(m.S.wideKeep).join('') : 'todas'}`); return filas; },
    group: agrupar(columnas),
    setPeriod: (d0, d1) => { pasos.push(`periodo ${d0}-${d1}`); Object.assign(m.S, { d0, d1 }); },
    refilter: () => pasos.push('refiltrar'),
    alone: (pintar) => `<solo>${pintar()}</solo>`,
  };
  return m;
};

export const herramientasDePrueba = (m, ui = {}) => ({
  m, ui,
  ch: {
    card: (titulo, cuerpo, o) => `<card «${titulo}» ${o.span} sub=«${o.sub ?? ''}» tip=«${o.tip ?? ''}»>${cuerpo}</card>`,
    heat: (r, c, nr, nc, o) => `<heat ${r}×${c} ${nr}×${nc} filas=${o.rows} saltos=${saltos(o.skipR)}|${saltos(o.skipC)} orden=${o.orderR ?? ''} ${o.title}>`,
    scorecard: (dim, grupos, o) => `<ficha ${dim} ${o.id} filas=${o.rows} grupos=${grupos.map(([g, c]) => `${g}:${c}`).join(';')} ref=${o.refLabel} ${o.title} saltos=${saltos(o.skip)} extra=${o.extra ? 'sí' : 'no'} top=${o.top ?? ''} hijo=${o.child ? `${o.child.dim}/${o.child.top}/${o.child.noun}` : ''}>`,
  },
  name: (k) => NOMBRES[k],
  grid: (...partes) => `<grid>${partes.join('')}</grid>`,
  noK: (k) => k === 0,
  noTheme: (k) => k === 9,
  wide: (filas) => filas,
  focusCls: (f) => (f === 'mo:1' ? 'mt-sel' : ''),
  solved: (i) => m.C.res[i] >= 0,
});
