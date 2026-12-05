import { crearPestanaBacklog } from '../ver-backlog.js';
import { COLUMNAS, ESTADOS, LADO, MES, NOMBRES, PERSONAS, UN_LADO } from './constantes.js';

const modeloDePrueba = ({ lados = UN_LADO, columnas = COLUMNAS, elegido = {}, porPersona = false, snap = 130000 }) => {
  const filas = columnas.rep.map((_, i) => i), anchos = [];
  return {
    C: columnas, OPEN: columnas.ab, SIDE: LADO, SNAP: snap, S: { d1: 2 * MES + 40000, f: elegido }, anchos, CRIT: 1, DI: { status: ESTADOS },
    CMP: () => lados[1] !== null, CO: () => (lados[1] ? [0, 1] : [0]), bySide: (l) => [0, 1, 2].map((k) => l.filter((i) => LADO[i] === k)), today: () => filas,
    perHead: () => porPersona, monthAt: (minuto) => Math.floor(minuto / MES), monthName: (k) => `mes ${k}`,
    widen: (l, dims, o) => { anchos.push(`${dims.join(',')}:${o.now}:${l.length}/${filas.filter(o.keep ?? (() => true)).length}`); return l; },
    isSel: (dim, k) => !!elegido[dim]?.has(k), anySel: (dim) => !!elegido[dim]?.size,
    group: (dim, l, conFilas) => [...new Set(l.map((i) => columnas[dim][i]))].map((k) => ({ k, rows: conFilas ? l.filter((i) => columnas[dim][i] === k) : null })).sort((a, b) => b.rows.length - a.rows.length),
    DIMS: {
      sit: { get: (i) => columnas.sit[i], label: (k) => `situación ${k}` }, age: { get: (i) => columnas.age[i], label: (k) => `edad ${k}` },
      ss: { get: (i) => columnas.ss[i], label: (k) => ['SISU', 'SGA'][k] }, tj: { get: (i) => columnas.tj[i] }, as: { label: (k) => PERSONAS[k] },
    },
  };
};

const cuantas = (l, cumple) => (cumple ? l.filter(cumple).length : '·');

const herramientasDePrueba = (m, ui, { cabezas = [1, 1], dias = 30 }) => ({
  m, ui,
  ch: {
    card: (titulo, cuerpo, o) => `<card «${titulo}» ${o.span} tip=«${o.tip}» sub=«${o.sub}»>${cuerpo}</card>`,
    kpis: (...partes) => `<kpis>${partes.join('')}</kpis>`,
    kpiCo: (nombre, cifras, formato, o) => `<kpico «${nombre}» ${cifras.map((c) => `${formato(c)}·${o.val(c)}·${c.n}`).join(' ')} mejor=${o.better} «${o.note}» ${o.names}>`,
    donut: (partes, [total, etiqueta], tamano) => `<donut ${partes.map((p) => `${p.cls}:${p.v}:${p.f}`).join(',')} ${total} ${etiqueta} ${tamano}>`,
    matrix: (filas, columnas, l, o) => `<matriz «${o.corner}» ${filas.map((r) => (r.head ? `[${r.head}]` : `${r.label}=${cuantas(l, r.test)}${r.f ? `(${r.f})` : ''}`)).join(' ')} | ${columnas.map((c) => `${c.label}=${cuantas(l, c.test)}`).join(' ')} | ${o.foot.label}=${cuantas(l, o.foot.test)} ${o.total}/${o.mttr}/${o.share}/${o.of} ancho=${m.S.wideNow}:${cuantas(m.today(), m.S.wideKeep)}>`,
  },
  name: (k) => NOMBRES[k],
  grid: (...partes) => `<grid>${partes.join('')}</grid>`,
  section: (titulo) => `<h2>${titulo}</h2>`,
  evolution: (o) => `<evolucion ${JSON.stringify(o)}>`,
  focusCls: (f) => (f === 'sit:1|sit:2' ? 'mt-focus' : ''),
  asRows: (filas) => filas.map(([label, test]) => ({ label, test })),
  prioRows: () => [['Crítica', (i) => m.C.pr[i] === 1], ['Alta', (i) => m.C.pr[i] === 2]],
  CARD_ROWS: () => [['SGA', (i) => m.C.tj[i].includes(1)], ['PRIO', (i) => m.C.tj[i].includes(2)], ['Sin tarjeta', () => false]],
  topRows: (dim, l, n) => [{ label: `${dim} (${n})`, test: (i) => l.includes(i) }],
  mixCmp: (filas, l, etiqueta) => `<mezcla ${etiqueta} ${filas.map((r) => (r.head ? `[${r.head}]` : `${r.label}=${cuantas(l, r.test)}`)).join(' ')}>`,
  cardsOf: (i) => m.C.tj[i],
  late: (i) => m.C.pr[i] === 1,
  old: (i) => m.SNAP - m.C.rep[i] > 50000,
  escd: (i) => m.C.vt[i] > 0,
  heads: () => cabezas,
  headsNote: () => ' (por persona)',
  teamNames: () => ['Equipo A', 'Equipo B'],
  days: () => dias,
  sideTable: (o) => `<lados ${o.cls} ${o.cols} ${o.blocks.map((b) => `[${b.head}·${b.note}] ${b.rows.map((r) => `<${o.rowAttrs(r)}>${r.label}${o.cells(r)}`).join('')}`).join('')} ${o.lead.label}${o.lead.cells} ${o.leadAtEnd}>`,
});

export const pintar = (opciones = {}, ui = {}) => {
  const m = modeloDePrueba(opciones), t = herramientasDePrueba(m, ui, opciones);
  return { m, ui, html: crearPestanaBacklog(t)(opciones.filas ?? m.today()) };
};
