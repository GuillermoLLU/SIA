import { crearPestanaUsoDeLaIa } from '../ver-uso-de-la-ia.js';
import { COLUMNAS, LADO, MESES, NOMBRES, NOMBRES_DE_IA, SERVICIOS, TODAS } from './constantes.js';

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

const celdasDe = (definiciones, x) => definiciones.map(([l, valor, formato, , , cuenta]) => `${l}=${valor(x) == null ? '·' : formato(valor(x), x)}${cuenta ? `/${cuenta(x)}` : ''}`).join(' ');

export const modeloDePrueba = ({ lados = [{ company: 0 }, null], porCabeza = false, columnas = COLUMNAS, meses = MESES, lado = LADO } = {}) => {
  const m = {
    C: columnas, DI: { svc: SERVICIOS }, MONTH: meses, S: { sides: lados, from: 1, to: 4 },
    CMP: () => lados[1] !== null, perHead: () => porCabeza,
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
  m, REQ: 2,
  ch: {
    card: (titulo, cuerpo, o) => `<card «${titulo}» ${o.span} sub=«${o.sub ?? ''}»>${cuerpo}</card>`,
    kpis: (...partes) => `<kpis>${partes.join('')}</kpis>`,
    kpiCo: (nombre, cifras, formato, o) => `<kpi «${nombre}» ${cifras.map((c) => `${formato(c)}·${o.val(c)}`).join(' ')} mejor=${o.better ?? ''} «${o.note}» ${o.names.join('/')}>`,
    scorecard: (dim, grupos, o) => { const ficha = {}, vacia = {}; o.extra(ficha, TODAS); o.extra(vacia, []); return `<ficha ${dim} ${o.id} ${grupos.map(([g, c]) => `${g}:${c}`).join(';')} ${o.refLabel} ${o.title} saltos=${[0, 1].filter(o.skip)} orden=${o.sort} ${JSON.stringify(ficha)} ${JSON.stringify(vacia)}>`; },
  },
  name: (k) => NOMBRES[k],
  grid: (...partes) => `<grid>${partes.join('')}</grid>`,
  ask: (pestana) => `<ask ${pestana}>`,
  section: (titulo) => `<h2>${titulo}</h2>`,
  noK: (k) => k === 0,
  heads: () => [3, 1],
  wide: (filas, claves) => { m.ancho = claves; return filas; },
  focusCls: (filtro) => `foco-${filtro}`,
  monthRows: () => [['mes 1', (i) => m.MONTH[i] === 1, 'mes:1'], ['mes 4', (i) => m.MONTH[i] === 4, 'mes:4']],
  prioRows: () => [['P1', (i) => i % 2 === 0, 'pr:1'], ['P9', () => false, 'pr:9']],
  monthBody: (filas, celdas, etiqueta) => [1, 2, 3, 4].map((k) => `<tr><${etiqueta}>mes ${k}</${etiqueta}>${celdas(filas.filter((i) => m.MONTH[i] === k))}</tr>`).join(''),
  sideRows: (filas, definiciones, pares, total) => [...definiciones.map(([l, cumple, f]) => ({ label: l, x: pares(m.bySide(filas.filter(cumple))), cls: 'mt-clk', attrs: `data-f="${f}"` })), { label: total, x: pares(m.bySide(filas)), cls: 'mt-tot' }],
  escd: (i) => m.C.esc[i] === 1,
  solved: (i) => m.C.res[i] >= 0,
  volume: (listas) => listas.slice(0, 2).map((l) => ({ n: l.length, v: l.length / 2 })),
  teamNames: () => NOMBRES,
  headsNote: () => ' (por persona)',
  pairTable: (etiqueta, definiciones, filas, n, grupos) => `<par «${etiqueta}» ${grupos.map(([g, c]) => `${g}:${c}`).join(';')} ${filas.map((f) => `[${f.head ?? f.label} ${f.cls ?? ''} ${f.attrs ?? ''} ${f.note ?? ''} ${(f.rows ?? [f]).map((r) => `${r.label}: ${r.x.map((x) => `${celdasDe(definiciones, x)} n=${n(x)}`).join(' | ')}`).join(' ; ')}]`).join('')}>`,
  qualityPivot: (filas, grupos, columnas) => `<calidad ${filas.length} ${grupos.map(([g, , cortes]) => `${g}: ${cortes.map(([l, cumple, f]) => `${l} ${f} ${celdasDe(columnas.flatMap(([, c]) => c), m.stats(filas.filter(cumple)))}`).join(' | ')}`).join(' ; ')}>`,
});

export const pintar = (opciones = {}, filas = TODAS) => {
  const m = modeloDePrueba(opciones);
  return { m, html: crearPestanaUsoDeLaIa(herramientasDePrueba(m))(filas) };
};
