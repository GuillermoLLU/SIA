import { COLUMNAS_DE_LA_SABANA } from '../../compartido/constantes-sabana.js';
import { crearPestanaSlas } from '../ver-slas.js';
import { COLUMNAS, DIAS, LADO, LIMITES_DEL_SLA, NOMBRES, PRIORIDADES, SNAP, TRAMOS, TRAMOS_EN_MINUTOS, TURNOS, UN_LADO } from './constantes.js';

const parte = (l, cumple) => (l.length ? l.filter(cumple).length / l.length : null);

const media = (l) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : null);

const enSla = (C) => (i) => {
  const limite = LIMITES_DEL_SLA[C.pr[i]];
  if (limite < 0) return 7;
  if (C.ip[i] >= 0) return C.ip[i] <= limite ? 0 : 1 + Math.min(2, Math.floor(C.ip[i] / limite / 2));
  if (!C.ab[i]) return 6;
  return SNAP - C.rep[i] <= limite ? 5 : 4;
};

const cifrasDe = (C) => (l) => {
  const sl = enSla(C), contadas = l.filter((i) => sl(i) <= 4), empezadas = l.filter((i) => C.ip[i] >= 0), cerradas = l.filter((i) => !C.ab[i]);
  return { n: l.length, sla: parte(contadas, (i) => sl(i) === 0), slaKo: contadas.filter((i) => sl(i) > 0).length, ip: media(empezadas.map((i) => C.ip[i])),
    reop: parte(l, (i) => C.ro[i]), bounce: parte(l, (i) => C.bo[i]), noIpDone: parte(cerradas, (i) => C.ip[i] < 0), escNoPend: parte(cerradas, (i) => C.es[i]),
    noCat: parte(l, (i) => !C.mo[i]), noDesc: parte(l, (i) => C.ro[i] && C.bo[i]), done: cerradas.length, noRes: parte(cerradas, (i) => C.bo[i]), inShift: parte(empezadas, (i) => C.ip[i] < 480) };
};

const tramoDe = (C) => (i) => {
  if (C.ip[i] >= 0) return TRAMOS_EN_MINUTOS.findIndex((l) => C.ip[i] <= l);
  return C.ab[i] ? 7 : 8;
};

const modeloDePrueba = ({ lados = UN_LADO, porCabeza = false, columnas = COLUMNAS, lado = LADO, prios = [1, 2, 3, 4], elegido = [] } = {}) => {
  const pasos = [], filas = columnas.pr.map((_, i) => i);
  const m = {
    C: columnas, DI: { prio: PRIORIDADES }, PRIOS: prios, SLA: LIMITES_DEL_SLA, SNAP, OPEN: columnas.ab, BASE: Date.UTC(2026, 0, 1), MIN_D: 0, END_D: 9999, S: { sides: lados, d0: 1440, d1: 2880, wideKeep: null }, pasos,
    slaLabel: (p) => `${PRIORIDADES[p]} · ${LIMITES_DEL_SLA[p]} min`, CMP: () => lados[1] !== null, perHead: () => porCabeza, heads: (k) => new Set(k ? [1, 2] : [1, 2, 3]),
    bySide: (l) => [0, 1, 2].map((k) => l.filter((i) => lado[i] === k)), isSel: (dim, k) => typeof k === 'number' && elegido.includes(`${dim}:${k}`), stats: cifrasDe(columnas),
    widen: (l, dims) => { pasos.push(`ancho ${dims}`); return l; },
    rows: (dim = '') => { pasos.push(`filas ${dim} ${m.S.wideKeep ? filas.map(m.S.wideKeep).join('') : 'todas'}`); return filas; },
    setPeriod: (d0, d1) => { pasos.push(`periodo ${d0}-${d1}`); Object.assign(m.S, { d0, d1 }); },
    refilter: () => { pasos.push('refiltrar'); },
    DIMS: { ini: { get: tramoDe(columnas), label: (k) => TRAMOS[k] }, sl: { get: enSla(columnas) }, tu: { get: (i) => columnas.tu[i], label: (k) => TURNOS[k] }, we: { get: (i) => columnas.we[i], label: (k) => DIAS[k] } },
  };
  return m;
};

const valor = (d, x) => (d[1](x) == null ? '·' : d[2](d[1](x), x));

const celdasDelPar = (definiciones, x) => definiciones.map((d) => `${d[0]}=${valor(d, x)}${d[5] ? `/${d[5](x)}` : ''}`).join(' ');

const celdasDelPivote = (definiciones, x) => definiciones.map((d) => `${d[0]}=${valor(d, x)}`).join(' ');

const cabeceras = (definiciones) => definiciones.map((d) => `${d[0]}(${d[3]}|${d[4]}${d[5] == null ? '' : `|${typeof d[5] === 'function' ? 'base' : `q${d[5]}`}`})`).join(';');

const filasDelBloque = (filas, definiciones, cifras) => ([l, cumple, f]) => `${l} ${f} ${celdasDelPivote(definiciones, cifras(filas.filter(cumple)))}`;

const pivote = (m) => (filas, bloques, grupos, primera, cifras = m.stats) => {
  const definiciones = grupos.flatMap(([, d]) => d);
  return `<pivote «${primera}» ${grupos.map(([g, d]) => `${g}:${d.length}`).join(';')} ${cabeceras(definiciones)} ${bloques.map(([cabeza, nota, l]) => `${cabeza}(${nota}): ${l.map(filasDelBloque(filas, definiciones, cifras)).join('; ')}`).join(' / ')} | Todas ${celdasDelPivote(definiciones, cifras(filas))}>`;
};

const herramientasDePrueba = (m, ui) => ({
  m, ui,
  ch: {
    card: (titulo, cuerpo, o) => `<card «${titulo}» ${o.span} sub=«${o.sub ?? ''}»>${cuerpo}</card>`,
    kpi: (nombre, v, nota, cls = '', atributos = '') => `<kpi «${nombre}» ${v} «${nota}» ${cls} ${atributos}>`,
    kpis: (...partes) => `<kpis>${partes.join('')}</kpis>`,
    kpiCo: (nombre, cifras, formato, o) => `<kpico «${nombre}» ${cifras.map((c) => `${formato(c)}·${o.val(c)}·${c.n}`).join(' ')} mejor=${o.better} «${o.note}» ${(o.names ?? []).join('/')} ${o.pick ? `${o.pick.attr} ${o.pick.on}` : 'sin-filtro'}>`,
    scorecard: (dim, grupos, o) => `<ficha ${dim} ${o.id} ${grupos.map(([g, c]) => `${g}:${c}`).join(';')} filas=${o.rows} ${o.refLabel} ${o.title} saltos=${[0, 1].filter(o.skip)}>`,
  },
  name: (k) => NOMBRES[k],
  grid: (...partes) => `<grid>${partes.join('')}</grid>`,
  ask: (pestana, texto) => `<ask ${pestana} ${texto}>`,
  section: (titulo) => `<h2>${titulo}</h2>`,
  noK: (k) => k === 0,
  slaPct: (s) => (s.sla == null ? '—' : `${Math.round(s.sla * 100)} %`),
  heads: () => (m.perHead() ? [3, 2] : [1, 1]),
  focusCls: (filtro) => `foco-${filtro}`,
  monthRows: () => [1, 2, 3].map((k) => [`mes ${k}`, (i) => m.C.me[i] === k, `month:${k}`]),
  prioRows: () => m.PRIOS.map((p) => [`P${p}`, (i) => m.C.pr[i] === p, `pr:${p}`]),
  CARD_ROWS: () => [['SGA', (i) => m.C.tj[i] === 0, 'tj:0'], ['SISU', (i) => m.C.tj[i] === 1, 'tj:1']],
  monthBody: (filas, celdas, etiqueta, sinVacios) => [1, 2, 3, 4].filter((k) => !sinVacios || filas.some((i) => m.C.me[i] === k)).map((k) => `<tr><${etiqueta}>mes ${k}</${etiqueta}>${celdas(filas.filter((i) => m.C.me[i] === k))}</tr>`).join(''),
  sideRows: (filas, definiciones, par, total) => [...definiciones.map(([label, cumple, f]) => ({ label, x: par(m.bySide(filas).map((l) => l.filter(cumple))), cls: `mt-clk foco-${f}`, attrs: `data-f="${f}"` })), { label: total, x: par(m.bySide(filas)), cls: 'mt-tot' }],
  escd: (i) => m.C.es[i] === 1,
  table: (etiqueta, columnas, cuerpo, grupos) => `<tabla «${etiqueta}» ${columnas.map(([l, n]) => `${l}/${n}`).join(';')} ${grupos.map(([g, n]) => `${g}:${n}`).join(';')}>${cuerpo}</tabla>`,
  pairTable: (etiqueta, definiciones, filas, base) => `<par «${etiqueta}» ${cabeceras(definiciones)} ${filas.map((f) => `[${f.label} ${f.cls} ${f.attrs ?? ''} ${f.x.map((x) => `${celdasDelPar(definiciones, x)} base=${base(x)}`).join(' | ')}]`).join('')}>`,
  spreadHead: (x, n, comparando) => `<th ${x.label} ${x.f} ${n} ${comparando}>`,
  spreadRow: (x, ultima, comparando) => `fila-${x.k}-${ultima}-${comparando}`,
  spreadWho: (x, comparando) => (comparando ? ` (${NOMBRES[x.k]})` : ''),
  spreadCell: (x, k, max, ultima, cls, atributos, ayuda) => `<td ${k} ${max.toFixed(3)} ${ultima} ${cls} ${atributos} «${ayuda(x.c[k] / (x.n || 1))}»>`,
  qualityPivot: pivote(m),
});

const sabana = (m, { list, cols }) => cols.map((c) => (COLUMNAS_DE_LA_SABANA.includes(c) ? `${c[0]} (compartida)` : `${c[0]}${c[2] ? `/${c[2]}` : ''}: ${list.map((i) => c[1](m, i)).join(' | ')}${c[3] ? ` orden ${list.map((i) => c[3](m, i))}` : ''}`));

export const pintar = (opciones = {}, ui = {}) => {
  const m = modeloDePrueba(opciones), html = crearPestanaSlas(herramientasDePrueba(m, ui))(opciones.filas ?? m.C.pr.map((_, i) => i));
  return { m, html, lista: ui.slaSheet?.list, sabana: ui.slaSheet ? sabana(m, ui.slaSheet) : null };
};
