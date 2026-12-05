import { crearPestanaResolucion } from '../ver-resolucion.js';
import { COLUMNAS, LADO, MESES, NOMBRES, TODAS, TRAMOS_DE_TIEMPO } from './constantes.js';

const agrupar = (C) => (dim, filas, conFilas) => {
  const grupos = new Map();
  for (const i of filas) {
    if (!grupos.has(C[dim][i])) grupos.set(C[dim][i], { k: C[dim][i], n: 0, rows: conFilas ? [] : null });
    grupos.get(C[dim][i]).n++;
    grupos.get(C[dim][i]).rows?.push(i);
  }
  return [...grupos.values()].sort((a, b) => b.n - a.n);
};

const parteDe = (filas, cumple) => (filas.length ? filas.filter(cumple).length / filas.length : null);

const cifrasDe = (C) => (filas) => {
  const r = filas.filter((i) => C.res[i] >= 0);
  return { n: filas.length, resolved: r.length, avg: r.length ? r.reduce((s, i) => s + C.res[i], 0) / r.length : null, mx: r.length ? Math.max(...r.map((i) => C.res[i])) : null,
    d1: parteDe(r, (i) => C.res[i] < 1440), d7: parteDe(r, (i) => C.res[i] >= 1440 && C.res[i] < 10080), d15: parteDe(r, (i) => C.res[i] >= 10080 && C.res[i] < 21600), w7: parteDe(r, (i) => C.res[i] >= 10080),
    vend: parteDe(r, (i) => C.fl[i] & 131072), rt: [r.length * 10, r.length * 20, r.length * 5, r.length * 3, r.length] };
};

const celdasDe = (definiciones, x) => definiciones.map(([l, valor, formato]) => `${l}=${valor(x) == null ? '·' : formato(valor(x), x)}`).join(' ');

export const modeloDePrueba = ({ lados = [{ company: 0 }, null], porCabeza = false, columnas = COLUMNAS, lado = LADO, meses = MESES, elegido = [] } = {}) => ({
  C: columnas, MONTH: meses, S: { sides: lados },
  CMP: () => lados[1] !== null, perHead: () => porCabeza, heads: (k) => new Set(k ? [1, 2] : [1, 2, 3]),
  bySide: (filas) => [filas.filter((i) => lado[i] === 0), filas.filter((i) => lado[i] === 1), []],
  stats: cifrasDe(columnas), group: agrupar(columnas), widen: (filas) => filas, rows: () => columnas.tb.map((_, i) => i),
  isSel: (dim, k) => elegido.includes(`${dim}:${k}`),
  DIMS: { tb: { get: (i) => columnas.tb[i], label: (k) => TRAMOS_DE_TIEMPO[k] }, mo: { label: (k) => `Módulo ${k}` } },
});

const herramientasDePrueba = (m) => ({
  m,
  ch: {
    card: (titulo, cuerpo, o) => `<card «${titulo}» ${o.span} sub=«${o.sub ?? ''}»>${cuerpo}</card>`,
    kpi: (nombre, valor, nota) => `<kpi «${nombre}» ${valor} «${nota}»>`,
    kpis: (...partes) => `<kpis>${partes.join('')}</kpis>`,
    kpiCo: (nombre, cifras, formato, o) => `<kpico «${nombre}» ${cifras.map((c) => `${formato(c)}·${o.val(c)}`).join(' ')} mejor=${o.better ?? ''} «${o.note}» ${(o.names ?? []).join('/')}>`,
    scorecard: (dim, grupos, o) => `<ficha ${dim} ${o.id} ${grupos.map(([g, c]) => `${g}:${c}`).join(';')} filas=${o.rows} ${o.refLabel} ${o.title} saltos=${[0, 1].filter(o.skip)} ${o.n.join('/')}>`,
  },
  name: (k) => NOMBRES[k],
  grid: (...partes) => `<grid>${partes.join('')}</grid>`,
  ask: (pestana, texto) => `<ask ${pestana} ${texto}>`,
  section: (titulo) => `<h2>${titulo}</h2>`,
  noK: (k) => k === 0,
  wide: (filas, claves) => { m.ancho = [...(m.ancho ?? []), ...claves]; return filas; },
  focusCls: (filtro) => `foco-${filtro}`,
  monthRows: () => [['mes 1', (i) => m.MONTH[i] === 1, 'mes:1'], ['mes 4', (i) => m.MONTH[i] === 4, 'mes:4']],
  prioRows: () => [['P1', (i) => m.C.pr[i] === 1, 'pr:1'], ['P2', (i) => m.C.pr[i] === 2, 'pr:2'], ['P9', () => false, 'pr:9']],
  monthBody: (filas, celdas) => [1, 2, 3, 4].map((k) => `<tr><td>mes ${k}</td>${celdas(filas.filter((i) => m.MONTH[i] === k))}</tr>`).join(''),
  escd: (i) => (m.C.fl[i] & 131072) !== 0,
  solved: (i) => m.C.tb[i] < 8,
  table: (etiqueta, columnas, cuerpo, grupos) => `<tabla «${etiqueta}» ${columnas.map(([l, n]) => `${l}/${n}`).join(';')} ${grupos.map(([g, n]) => `${g}:${n}`).join(';')}>${cuerpo}</tabla>`,
  cardsOf: (i) => [m.C.tj[i]],
  volume: (listas) => listas.slice(0, 2).map((l) => ({ n: l.length, v: l.length / 2 })),
  teamNames: () => NOMBRES,
  headsNote: () => ' (por persona)',
  pairTable: (etiqueta, definiciones, filas) => `<par «${etiqueta}» ${filas.map((f) => `[${f.label} ${f.cls} ${f.attrs ?? ''} ${f.x.map((x) => celdasDe(definiciones, x)).join(' | ')}]`).join('')}>`,
  spreadHead: (x, n, comparando) => `<th ${x.label} ${n} ${comparando}>`,
  spreadRow: (x, ultima, comparando) => `fila-${x.k}-${ultima}-${comparando}`,
  spreadWho: (x, comparando) => (comparando ? ` (${NOMBRES[x.k]})` : ''),
  spreadCell: (x, k, max, ultima, cls, atributos, ayuda) => `<td ${k} ${max.toFixed(3)} ${ultima} ${cls} ${atributos} «${ayuda(x.c[k] / (x.n || 1))}»>`,
});

export const pintar = (opciones = {}, filas = TODAS) => {
  const m = modeloDePrueba(opciones);
  return { m, html: crearPestanaResolucion(herramientasDePrueba(m))(filas) };
};
