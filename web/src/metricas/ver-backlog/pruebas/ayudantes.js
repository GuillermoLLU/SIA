import { crearPestanaBacklog } from '../ver-backlog.js';
import { COLUMNAS, ESTADOS, LADO, MES, NOMBRES, PERSONAS, PLAZOS, PRIORIDADES, UN_LADO } from './constantes.js';

const modeloDePrueba = ({ lados = UN_LADO, columnas = COLUMNAS, elegido = {}, porPersona = false, snap = 130000, cabezas = [1, 1], dias = 30, periodo = [2 * MES, 2 * MES + 40000], desde = 0, equipo = LADO, lado = LADO, fin = 3 * MES }) => {
  const filas = columnas.rep.map((_, i) => i), anchos = [];
  return {
    C: columnas, OPEN: columnas.ab, SIDE: lado, SNAP: snap, SLA: PLAZOS, S: { d0: periodo[0], d1: periodo[1], f: elegido, sides: lados }, BASE: Date.UTC(2026, 0, 1), MIN_D: desde, END_D: fin, TEAM: equipo, anchos, CRIT: 1, PRIOS: [1, 2], DI: { status: ESTADOS, prio: PRIORIDADES }, NAMES: () => NOMBRES,
    heads: (k) => new Set(Array.from({ length: cabezas[k] }, (_, j) => j)), periodSlots: () => [dias, dias, dias],
    CMP: () => lados[1] !== null, CO: () => (lados[1] ? [0, 1] : [0]), bySide: (l) => [0, 1, 2].map((k) => l.filter((i) => lado[i] === k)), today: (sinFiltro = false, dim = null) => (dim && !sinFiltro ? filas.filter((i) => lado[i] === 0) : filas), dayName: (minuto) => `día ${Math.floor(minuto / 1440)}`,
    perHead: () => porPersona, monthAt: (minuto) => Math.floor(minuto / MES), monthName: (k) => `mes ${k}`,
    widen: (l, dims, o = {}) => { anchos.push(`${dims.join(',')}:${o.now}:${l.length}/${filas.filter(o.keep ?? (() => true)).length}`); return l; },
    isSel: (dim, k) => !!elegido[dim]?.has(k), anySel: (dim) => !!elegido[dim]?.size,
    group: (dim, l, conFilas) => [...new Set(l.map((i) => columnas[dim][i]))].map((k) => ({ k, n: l.filter((i) => columnas[dim][i] === k).length, rows: conFilas ? l.filter((i) => columnas[dim][i] === k) : null })).sort((a, b) => b.n - a.n),
    DIMS: {
      sit: { get: (i) => columnas.sit[i], label: (k) => `situación ${k}` }, age: { get: (i) => columnas.age[i], label: (k) => `edad ${k}` },
      ss: { get: (i) => columnas.ss[i], label: (k) => ['SISU', 'SGA'][k] }, tj: { get: (i) => columnas.tj[i] }, as: { label: (k) => PERSONAS[k] },
      mo: { get: (i) => columnas.mo[i], label: (k) => `módulo ${k}` }, ce: { get: (i) => columnas.ce[i], label: (k) => `centro ${k}` }, vp: { get: (i) => columnas.vp[i], label: (k) => `proyecto ${k}` },
    },
  };
};

const cuantas = (l, cumple) => (cumple ? l.filter(cumple).length : '·');

const herramientasDePrueba = (m, ui, { cabezas = [1, 1] }) => ({
  m, ui,
  ch: {
    card: (titulo, cuerpo, o) => `<card «${titulo}» ${o.span} tip=«${o.tip}» sub=«${o.sub}»>${cuerpo}</card>`,
    kpis: (...partes) => `<kpis>${partes.join('')}</kpis>`,
    legend: () => '<leyenda>',
    kpiCo: (nombre, cifras, formato, o) => `<kpico «${nombre}» ${cifras.map((c) => `${formato(c)}·${o.val(c)}·${c.n}`).join(' ')} mejor=${o.better} «${o.note}» ${o.names}>`,
    donut: (partes, [total, etiqueta], tamano) => `<donut ${partes.map((p) => `${p.cls}:${p.v}:${p.f}`).join(',')} ${total} ${etiqueta} ${tamano}>`,
    matrix: (filas, columnas, l, o) => `<matriz «${o.corner}» ${filas.map((r) => (r.head ? `[${r.head}]` : `${r.label}=${cuantas(l, r.test)}${r.f ? `(${r.f})` : ''}`)).join(' ')} | ${columnas.map((c) => `${c.label}=${cuantas(l, c.test)}`).join(' ')} | ${o.foot.label}=${cuantas(l, o.foot.test)} ${o.total}/${o.mttr}/${o.share}/${o.of} ancho=${m.S.wideNow}:${cuantas(m.today(), m.S.wideKeep)}>`,
  },
  name: (k) => NOMBRES[k],
  grid: (...partes) => `<grid>${partes.join('')}</grid>`,
  dayTicks: (m0, n) => [{ k: 0, label: `0 de ${n}`, sub: n > 7 ? 'mes' : null }, { k: n - 1, label: `${n - 1}`, sub: null }],
  yGrid: (dibujo, y, max) => `<rejilla ${dibujo.W} ${max.toFixed(1)}>`,
  lineScale: (valores, n, dibujo) => ({ max: Math.max(1, ...valores), x: (i) => dibujo.L + i * (dibujo.W - dibujo.L - dibujo.R) / Math.max(n, 1), y: (v) => dibujo.T + v }),
  focusCls: (f) => (f === 'sit:1|sit:2' ? 'mt-focus' : ''),
  escd: (i) => m.C.vt[i] > 0,
  heads: () => cabezas,
  wide: (filas) => filas,
});

export const pintar = (opciones = {}, ui = {}) => {
  const m = modeloDePrueba(opciones), t = herramientasDePrueba(m, ui, opciones);
  return { m, ui, html: crearPestanaBacklog(t)(opciones.filas ?? m.today()) };
};

export const evolucionDe = (html) => html.match(/<card «Evolución del backlog»[\s\S]*?<\/card>/)[0];

export const anchosDeLasBarras = (html) => [...new Set([...html.matchAll(/<rect class="mt-pq\d" x="[^"]*" y="[^"]*" width="([^"]*)"/g)].map((x) => x[1]))];
