import { porCabeza } from '../compartido/ayudantes-lados.js';
import { LIMITES_DE_INICIO, MINIMO_POR_CELDA } from './constantes.js';

const lineaDeInicio = (m, [etiqueta, filtro, p], lista, k) => {
  const c = new Array(9).fill(0);
  for (const i of lista) c[m.DIMS.ini.get(i)]++;
  return { label: etiqueta, f: filtro, k, n: lista.length, c, s: m.stats(lista), lim: p == null ? -1 : LIMITES_DE_INICIO.indexOf(m.SLA[p]) };
};

const bloqueDeLaPrioridad = (m, porLado, p) => porLado.map((l, k) => lineaDeInicio(m, [m.slaLabel(p), `pr:${p}`, p], l.filter((i) => m.C.pr[i] === p), k));

export const bloquesDeInicio = (m, filas, porLado) => {
  const blocks = [...m.PRIOS.filter((p) => filas.some((i) => m.C.pr[i] === p)).map((p) => bloqueDeLaPrioridad(m, porLado, p)), porLado.map((l, k) => lineaDeInicio(m, ['Todas', null, null], l, k))];
  return { blocks, max: Math.max(0.01, ...blocks.slice(0, -1).flat().flatMap((x) => x.c.map((v) => v / (x.n || 1)))) };
};

export const cifrasDeSla = (m) => (l) => {
  const s = m.stats(l);
  s.byP = [];
  s.nP = [];
  for (const p of m.PRIOS) {
    const t = m.stats(l.filter((i) => m.C.pr[i] === p));
    s.byP[p] = t.sla;
    s.nP[p] = t.n;
  }
  return s;
};

export const paresDeSla = (m, listas) => {
  const H = porCabeza(m), cifras = cifrasDeSla(m);
  return [0, 1].map((k) => {
    const s = cifras(listas[k]);
    return Object.assign(s, { vol: s.n / H[k], H: H[k] });
  });
};

export const personaFrenteAlEquipo = (m) => {
  const p = m.S.sides[0].people ? 0 : 1, t = 1 - p;
  return m.S.sides[t].people ? null : { p, t };
};

const aTiempo = (m) => (i) => {
  const k = m.DIMS.sl.get(i);
  return k === 0 ? 1 : k <= 4 ? 0 : null;
};

const sumar = (mapa, k, v) => {
  const x = mapa.get(k) || [0, 0];
  x[0] += v;
  x[1]++;
  mapa.set(k, x);
};

const aciertosDe = (m, referencia) => {
  const acierto = aTiempo(m), celda = new Map(), prioridad = new Map();
  for (const i of referencia.filter((j) => acierto(j) != null)) {
    sumar(celda, `${m.C.pr[i]}:${m.C.mo[i]}`, acierto(i));
    sumar(prioridad, m.C.pr[i], acierto(i));
  }
  return { celda, prioridad };
};

export const slaEsperado = (m, trabajo, referencia) => {
  const acierto = aTiempo(m), { celda, prioridad } = aciertosDe(m, referencia);
  const partes = trabajo.filter((i) => acierto(i) != null).map((i) => {
    const c = celda.get(`${m.C.pr[i]}:${m.C.mo[i]}`);
    return c && c[1] >= MINIMO_POR_CELDA ? c : prioridad.get(m.C.pr[i]);
  }).filter(Boolean);
  return partes.length ? partes.reduce((t, x) => t + x[0] / x[1], 0) / partes.length : null;
};
