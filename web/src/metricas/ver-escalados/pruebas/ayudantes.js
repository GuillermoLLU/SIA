import { crearPestanaEscalados } from '../ver-escalados.js';
import { ABIERTAS, COLUMNAS, DEL_PERIODO, NOMBRES, TODAS, UN_LADO } from './constantes.js';

const agrupar = (C) => (dim, filas, conFilas) => [...new Set(filas.map((i) => C[dim][i]))]
  .map((k) => ({ k, n: filas.filter((i) => C[dim][i] === k).length, rows: conFilas ? filas.filter((i) => C[dim][i] === k) : null })).sort((a, b) => b.n - a.n || a.k - b.k);

const modeloDePrueba = ({ lados = UN_LADO, columnas = COLUMNAS, abiertas = ABIERTAS, todas = TODAS, elegidos = {}, snap = 2000 }) => {
  const pedidas = [];
  return {
    C: columnas, OPEN: abiertas, SNAP: snap, pedidas, BASE: Date.UTC(2026, 0, 1), S: { d0: 0, d1: 2 * 1440 }, DI: { prio: ['', 'CRITICAL', 'HIGH'], vtext: ['', 'TEC: SGA-1'] },
    DIMS: {
      vp: { label: (k) => `SGA · P${k}` }, sit: { get: (i) => columnas.sit[i] }, as: { label: (k) => `Persona ${k}` }, ce: { label: (k) => `Centro ${k}` },
      mb: { get: (i) => columnas.mb[i], label: (k) => `cambio ${k}` },
    },
    group: agrupar(columnas), today: (sinFiltro, sin) => { pedidas.push(`hoy ${sinFiltro} ${sin}`); return todas; }, rows: (sin) => { pedidas.push(`filas ${sin}`); return todas; },
    anySel: (dim) => !!elegidos[dim], isSel: (dim, k) => elegidos[dim] === k, CMP: () => lados[1] !== null, alone: (pintar) => `<solo>${pintar(DEL_PERIODO)}</solo>`,
  };
};

const herramientasDePrueba = (m, ui) => ({
  m, ui,
  ch: {
    card: (titulo, cuerpo, o) => `<card «${titulo}» ${o.span} tip=«${o.tip}» sub=«${o.sub}»>${cuerpo}</card>`,
    kpi: (nombre, valor, nota, cls = '', atributos = '') => `<kpi «${nombre}» ${valor} «${nota}» ${cls} ${atributos}>`,
    kpis: (...partes) => `<kpis>${partes.join('')}</kpis>`,
    scorecard: (dim, grupos, o) => { const st = {}; o.extra(st, o.rows); return `<scorecard ${dim} ${JSON.stringify(grupos)} ${o.id} filas=${o.rows} sin=${[0, 1, 2].filter(o.skip)} ${o.refLabel} ${o.title} ${o.n} esc=${JSON.stringify(st)}>`; },
  },
  name: (k) => NOMBRES[k],
  grid: (...partes) => `<grid>${partes.join('')}</grid>`,
  ask: (pestana, texto) => `<ask ${pestana} ${texto}>`,
  noK: (k) => k === 0,
  escd: (i) => m.C.esc[i] === 1,
  solved: (i) => m.C.res[i] >= 0 && !m.OPEN[i],
});

export const herramientas = (opciones = {}, ui = {}) => herramientasDePrueba(modeloDePrueba(opciones), ui);

export const pintar = (opciones = {}, ui = {}) => {
  const t = herramientas(opciones, ui), html = crearPestanaEscalados(t)(opciones.filas ?? DEL_PERIODO);
  return { html, ui, pedidas: t.m.pedidas, sabana: ui.escSheet && sabanaDe(t) };
};

export const sabanaDe = (t) => [t.ui.escSheet.list, t.ui.escSheet.cols.map((c) => [c[0], c[2] ?? '', ...t.ui.escSheet.list.map((i) => c[1](t.m, i))])];
