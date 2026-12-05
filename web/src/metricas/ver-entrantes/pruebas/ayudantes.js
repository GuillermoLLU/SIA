import { crearPestanaEntrantes } from '../ver-entrantes.js';
import { ABIERTAS, COLUMNAS, LADO, MES, NOMBRES, PRIORIDADES, UN_LADO } from './constantes.js';

const parte = (l, cumple) => (l.length ? l.filter(cumple).length / l.length : null);

const modeloDePrueba = ({ lados = UN_LADO, porPersona = false, periodo = null, foto = 3 * MES + 5000, dias = 60, columnas = COLUMNAS, personas = [[1, 2, 3], [1]] }) => {
  const filas = COLUMNAS.rep.map((_, i) => i), diario = !!periodo, S = periodo ? { ...periodo, from: 1, to: 1 } : { d0: MES, d1: 3 * MES, from: 1, to: 2 };
  return {
    C: columnas, OPEN: ABIERTAS, SNAP: foto, END_D: foto, S: { ...S, sides: lados }, LASTM: 2, MONTH: COLUMNAS.rep.map((r) => Math.floor(r / MES)), PRIOS: [1, 2, 3, 4, 5], DI: { prio: PRIORIDADES },
    NAMES: () => NOMBRES, CMP: () => lados[1] !== null, CO: () => (lados[1] ? [0, 1] : [0]), bySide: (l) => [0, 1, 2].map((k) => l.filter((i) => LADO[i] === k)), today: () => filas,
    daily: () => diario, monthName: (k) => `mes ${k}`, dayName: (minuto) => `día ${Math.floor(minuto / 1440)}`, minuteOf: (k) => k * MES,
    perHead: () => porPersona, periodSlots: () => [dias, dias, dias], heads: (k) => new Set(personas[k]), widen: (l) => l,
    stats: (l) => ({ n: l.length, sla: parte(l, (i) => COLUMNAS.pr[i] !== 2) }), slaLabel: (p) => `P${p} · ${p * 10} min`,
    group: (dim, l) => [...new Set(l.map((i) => columnas[dim][i]))].map((k) => ({ k, n: l.filter((i) => columnas[dim][i] === k).length })).sort((a, b) => b.n - a.n),
    DIMS: { sv: { get: (i) => columnas.sv[i], label: (k) => `servicio ${k}` }, op: { get: (i) => columnas.op[i], label: (k) => `operación ${k}` }, tj: { get: (i) => columnas.tj[i] } },
  };
};

const cuantas = (l, cumple) => l.filter(cumple).length;

const herramientasDePrueba = (m, ui) => ({
  m, ui,
  ch: {
    card: (titulo, cuerpo, o) => `<card «${titulo}» ${o.span} sub=«${o.sub}»>${cuerpo}</card>`,
    kpis: (...partes) => `<kpis>${partes.join('')}</kpis>`,
    kpiCo: (nombre, cifras, formato, o) => `<kpico «${nombre}» ${cifras.map((c) => `${formato(c)}·${o.val(c)}·${c.n}`).join(' ')} mejor=${o.better} signo=${o.pctSign} «${o.note}» ${o.names}>`,
    matrix: (filas, columnas, l, o) => `<matriz «${o.corner}» ${filas.map((r) => (r.head ? `[${r.head}]` : `${r.label}=${cuantas(l, r.test)}(${r.f})`)).join(' ')} | ${columnas.map((c) => `${c.label}=${cuantas(l, c.test)}`).join(' ')} | ${o.foot.label}=${cuantas(l, o.foot.test)} ${o.total}/${o.share}/${o.footTop}>`,
  },
  name: (k) => NOMBRES[k],
  grid: (...partes) => `<grid>${partes.join('')}</grid>`,
  table: (primera, cabeceras, filas, grupos) => `<tabla «${primera}» ${cabeceras.map(([l, a]) => `${l}/${a}`).join(';')} ${grupos.map(([g, n]) => `${g}:${n}`).join(';')}>${filas}</tabla>`,
  shareOf: (T, cumple) => T.map((l) => ({ n: l.length, v: parte(l, cumple) })),
  heads: () => (m.perHead() ? [3, 1] : [1, 1]),
  wide: (l) => l,
  focusCls: () => '',
  dayTicks: (m0, n) => [{ k: 0, label: `0 de ${n}`, sub: n > 7 ? 'mes' : null }, { k: n - 1, label: `${n - 1}`, sub: null }],
  yGrid: (dibujo, y, max) => `<rejilla ${dibujo.W} ${max.toFixed(1)}>`,
});

export const pintar = (opciones = {}, ui = {}) => {
  const m = modeloDePrueba(opciones);
  return crearPestanaEntrantes(herramientasDePrueba(m, ui))(opciones.filas ?? m.today());
};

export const anchosDeLasBarras = (html) => [...new Set([...html.matchAll(/<rect class="mt-(?:dn|fl)-[a-z]+" x="[^"]*" y="[^"]*" width="([^"]*)"/g)].map((x) => x[1]))];

export const matrizDe = (html) => html.match(/<matriz[^>]*>/)[0];
