import { esc } from '../../ui/html.js';
import { duracion, numero } from '../compartido/ayudantes-formato.js';
import { mttrDe } from '../compartido/ayudantes-mttr.js';
import { AYUDA_DE_LOS_MESES, OBJETIVO_DE_MTTR } from './constantes.js';

const tono = (v) => {
  if (v == null || v === OBJETIVO_DE_MTTR) return '';
  return v > OBJETIVO_DE_MTTR ? 'bad' : 'good';
};

const mesDe = (m) => (i) => m.monthAt(m.C.rep[i]);

const mttrDeLosMeses = (c, k, meses) => mttrDe(c.m, c.todas[k].filter((i) => meses.includes(mesDe(c.m)(i)))).mttr;

const geometria = (comparando, lados, n) => {
  const W = comparando ? 1240 : 480, H = comparando ? 200 : 180, B = comparando ? 30 + 16 * lados : 46, slot = (W - 16) / n;
  return { W, H, T: 22, B, L: 8, R: 8, slot, bw: Math.min(56, (slot * 0.62) / lados) };
};

const columna = (c, j, x0) => (k, s) => {
  const v = c.abiertas[s][j], x = x0 + c.g.bw * s, y = c.y(v);
  return `<rect class="mt-f${k}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(c.g.bw - 2).toFixed(1)}" height="${(c.g.H - c.g.B - y).toFixed(1)}" rx="2"/>`
    + (v ? `<text x="${(x + c.g.bw / 2 - 1).toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle" class="mt-mm-n">${numero(v)}</text>` : '');
};

const mttrVisto = (v) => (v == null ? '—' : duracion(v));

const ayudaDelMes = (c, mes, j) => `${c.m.monthName(mes)}\n${c.cos.map((k, s) => `${c.comparando ? `${c.t.name(k)}: ` : ''}${numero(c.abiertas[s][j])} abiertas · MTTR ${mttrVisto(c.tiempos[s][j])}`).join('\n')}`;

const barra = (c) => (mes, j) => {
  const { g } = c, x0 = g.L + g.slot * j + g.slot / 2 - (g.bw * c.cos.length) / 2, xc = g.L + g.slot * (j + 0.5);
  const etiqueta = `<text x="${xc.toFixed(1)}" y="${g.H - g.B + 16}" text-anchor="middle" class="mt-axis">${esc(c.m.monthName(mes))}</text>`;
  const ttr = c.cos.map((k, s) => `<text x="${xc.toFixed(1)}" y="${g.H - g.B + 32 + 16 * s}" text-anchor="middle" class="mt-mm-t ${tono(c.tiempos[s][j])}">${c.comparando ? `${esc(c.t.name(k))}: ` : ''}${mttrVisto(c.tiempos[s][j])}</text>`).join('');
  const apagado = c.m.anySel('mes') && !c.m.isSel('mes', mes) ? ' mt-mm-off' : '';
  return `<g class="mt-clk${apagado}" data-f="mes:${mes}">${c.cos.map(columna(c, j, x0)).join('')}${etiqueta}${ttr}<rect class="mt-hit" x="${(g.L + g.slot * j).toFixed(1)}" y="0" width="${g.slot.toFixed(1)}" height="${g.H}" data-tip="${esc(`${ayudaDelMes(c, mes, j)}
Clic para filtrar por este mes.`)}"/></g>`;
};

const totales = (c, meses) => c.cos.map((k) => {
  const v = mttrDeLosMeses(c, k, meses);
  return `<span>${c.comparando ? `<i class="mt-sw mt-c${k}"></i>${esc(c.t.name(k))}: ` : 'Total: '}<b>${numero(c.P[k].length)}</b> abiertas · MTTR <b class="mt-diff ${tono(v)}">${mttrVisto(v)}</b></span>`;
}).join('');

export const losMeses = (t, todas0, P0) => {
  const { m } = t, cos = m.CO(), comparando = m.CMP(), span = comparando ? 's12' : 's4';
  const c = { t, m, cos, comparando, todas: todas0.map((l) => m.widen(l, ['mes'], { now: true })), P: P0.map((l) => m.widen(l, ['mes'], { now: true, keep: (i) => m.OPEN[i] })) };
  const meses = [...new Set(cos.flatMap((k) => c.P[k].map(mesDe(m))))].sort((a, b) => a - b);
  if (!meses.length) return t.ch.card('Meses con incidencias abiertas', '<p class="mt-mut mt-small">Nada abierto con estos filtros.</p>', { span, tip: AYUDA_DE_LOS_MESES });
  c.abiertas = cos.map((k) => meses.map((mes) => c.P[k].filter((i) => mesDe(m)(i) === mes).length));
  c.tiempos = cos.map((k) => meses.map((mes) => mttrDeLosMeses(c, k, [mes])));
  c.g = geometria(comparando, cos.length, meses.length);
  const max = Math.max(...c.abiertas.flat());
  c.y = (v) => c.g.T + (c.g.H - c.g.T - c.g.B) * (1 - v / max);
  const base = `<line x1="${c.g.L}" x2="${c.g.W - c.g.R}" y1="${c.g.H - c.g.B}" y2="${c.g.H - c.g.B}" class="mt-gridline"/>`;
  return t.ch.card('Meses con incidencias abiertas', `<div class="mt-mm-total">${totales(c, meses)}</div><svg viewBox="0 0 ${c.g.W} ${c.g.H}" class="mt-svg" data-marca="meses-con-abiertas">${base}${meses.map(barra(c)).join('')}</svg>`, { span, tip: AYUDA_DE_LOS_MESES });
};
