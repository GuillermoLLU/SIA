import { esc } from '../../ui/html.js';
import { duracion } from '../compartido/ayudantes-formato.js';
import { porCabeza } from '../compartido/ayudantes-lados.js';
import { claramentePeor } from '../compartido/ayudantes-reglas.js';
import { MINIMO_DE_INCIDENCIAS } from '../compartido/constantes-reglas.js';
import { ESCALADA, MODULOS_DE_LA_PERSONA, SIN_RESOLVER } from './constantes.js';

export const resuelta = (m) => (i) => m.DIMS.tb.get(i) < SIN_RESOLVER;

export const escalada = (m) => (i) => (m.C.fl[i] & ESCALADA) !== 0;

const fila = (m, [etiqueta, cumple, filtro], k, lista) => {
  const l = cumple ? lista.filter(cumple) : lista, c = new Array(8).fill(0);
  for (const i of l) c[m.DIMS.tb.get(i)]++;
  return { label: etiqueta, f: filtro, k, n: l.length, c, s: m.stats(l) };
};

export const bloquesDeTiempo = (m, filas, porLado) => {
  const esEscalada = escalada(m), clases = [['Sin escalar', (i) => !esEscalada(i), 'es:0'], ['Escaladas', esEscalada, 'es:1'], ['Todas las resueltas', null, null]];
  const blocks = clases.map((clase) => porLado.map((lista, k) => fila(m, clase, k, lista)));
  return { blocks, max: Math.max(0.01, ...blocks.flat().flatMap((x) => x.c.map((v) => v / (x.n || 1)))) };
};

const parteVista = (x, tramos) => Math.round(tramos.reduce((t, k) => t + x.c[k], 0) / x.n * 100);

export const mejorQue = (x, o, tramos, mejor) => !!mejor && !!x.n && !!o.n && parteVista(x, tramos) !== parteVista(o, tramos) && (mejor === 'high') === (parteVista(x, tramos) > parteVista(o, tramos));

export const partesDelMes = (m) => (l) => {
  const r = l.filter(resuelta(m)), e = r.filter(escalada(m)), a = m.stats(l);
  a.escShare = r.length ? e.length / r.length : null;
  return { a, n: m.stats(r.filter((i) => !escalada(m)(i))), e: m.stats(e) };
};

export const valorDe = (x, d) => (x[d[1]].resolved ? d[2](x[d[1]]) : null);

export const peorQue = (x, d, v, total) => x[d[1]].resolved >= MINIMO_DE_INCIDENCIAS && claramentePeor(v, valorDe(total, d), d[4]);

export const paresResueltos = (m, listas) => {
  const H = porCabeza(m);
  return [0, 1].map((k) => {
    const s = m.stats(listas[k]);
    return Object.assign(s, { vol: s.resolved / H[k], H: H[k] });
  });
};

export const modulosPorLado = (m, R, porLado, primero) => {
  const suyas = new Set(porLado[primero]);
  const grupos = m.group('mo', R, true).filter((x) => x.k).map((x) => ({ ...x, own: x.rows.filter((i) => suyas.has(i)).length }))
    .filter((x) => x.own).sort((a, b) => b.own - a.own || b.n - a.n);
  return { top: grupos.slice(0, MODULOS_DE_LA_PERSONA), rest: grupos.slice(MODULOS_DE_LA_PERSONA).flatMap((x) => x.rows), all: grupos.length };
};

export const personaFrenteAlEquipo = (m) => {
  const { sides } = m.S, p = sides[0].people ? 0 : 1, t = 1 - p;
  return !sides[1] || !sides[p].people || sides[t].people ? null : { p, t };
};

export const mediaEsperada = (m, R, { p, t }) => {
  const media = new Map(m.group('mo', R[t], true).map((x) => [x.k, m.stats(x.rows).avg]));
  const suyos = m.group('mo', R[p]), todo = m.stats(R[t]).avg;
  const esperada = suyos.length ? suyos.reduce((a, x) => a + x.n * (media.get(x.k) ?? todo), 0) / R[p].length : null;
  return { own: R[p].length ? m.stats(R[p]).avg : null, expected: esperada, n: [R[p].length, R[t].length] };
};

export const cabeceraDeBloque = (titulo, nota, n) => `<th class="mt-gl" rowspan="${n}">${esc(titulo)}${nota ? `<small>${esc(nota)}</small>` : ''}</th>`;

export const mediaORaya = (s) => duracion(s.resolved ? s.avg : null);
