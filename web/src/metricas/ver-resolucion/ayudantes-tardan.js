import { esc } from '../../ui/html.js';
import { enPorcentaje, numero } from '../compartido/ayudantes-formato.js';
import { bloquesDeTiempo, mediaORaya, mejorQue, resuelta } from './ayudantes-resolucion.js';
import { cabeceraComparando, cabeceraDelCorte, celdaDelReparto, claseDeLaFila, quienEs } from './ayudantes-reparto.js';
import { TRAMOS } from './constantes.js';

const suma = (x, tramos) => tramos.reduce((a, k) => a + x.c[k], 0);

const celdaDelTramo = (t, x, contexto, k, j) => celdaDelReparto(x, k, contexto, j ? '' : 'mt-gsep', x.f ? `data-f2="${x.f}|tb:${k}"` : `data-f="tb:${k}"`,
  (parte) => `${x.label}${quienEs(t, x, contexto.comparando)} · ${t.m.DIMS.tb.label(k)}\n${numero(x.c[k])} de ${numero(x.n)} (${enPorcentaje(parte, 1)})`);

const totalDelTramo = (t, x, o, [g, tramos, mejor], comparando) => `<td class="mt-total mt-ttr-sub ${comparando && mejorQue(x, o, tramos, mejor) ? 'mt-better' : ''}" data-tip="${esc(`${x.label}${quienEs(t, x, comparando)} · ${g.toLowerCase()}\n${numero(suma(x, tramos))} de ${numero(x.n)}`)}">${enPorcentaje(suma(x, tramos) / (x.n || 1))}</td>`;

const celdas = (t, x, o, contexto) => TRAMOS.map((tramo) => tramo[1].map((k, j) => celdaDelTramo(t, x, contexto, k, j)).join('') + totalDelTramo(t, x, o, tramo, contexto.comparando)).join('');

const filaDelBloque = (t, contexto) => (x, k, par) => `<tr class="${claseDeLaFila(x, contexto.ultima, contexto.comparando)} ${t.focusCls(x.f)}">${contexto.comparando ? cabeceraComparando(t, x, par.length) : cabeceraDelCorte(x)}<td class="mt-total mt-num">${numero(x.n)}</td><td class="mt-total mt-num"><b>${mediaORaya(x.s)}</b></td>${celdas(t, x, par[1 - k] || x, contexto)}</tr>`;

const cabeceraDeTramos = (t) => TRAMOS.map(([, tramos]) => tramos.map((k, j) => `<th class="${j ? '' : 'mt-gsep'}">${t.m.DIMS.tb.label(k)}</th>`).join('') + '<th class="mt-ttr-sub">Total</th>').join('');

export const tablaDeCuantoTardan = (t, filas0) => {
  const { m } = t, filas = m.widen(filas0, ['es', 'pr']), R = filas.filter(resuelta(m)), comparando = m.CMP(), porLado = comparando ? m.bySide(R).slice(0, 2) : [R];
  const { blocks, max } = bloquesDeTiempo(m, filas, porLado);
  const cuerpo = blocks.map((par, b) => par.map(filaDelBloque(t, { max, comparando, ultima: b === blocks.length - 1 })).join('')).join('');
  return `<div class="mt-tablewrap"><table class="mt-hm mt-ttr" data-marca="cuanto-tardan"><colgroup>${comparando ? '<col style="width:10%"><col style="width:11%">' : '<col style="width:14%">'}<col style="width:7%"><col style="width:8%">${TRAMOS.map(([, ks]) => '<col>'.repeat(ks.length) + '<col class="mt-ttr-subc">').join('')}</colgroup><thead>
      <tr class="mt-cgrp"><th colspan="${comparando ? 4 : 3}"></th>${TRAMOS.map(([g, ks]) => `<th colspan="${ks.length + 1}">${g}</th>`).join('')}</tr>
      <tr><th colspan="${comparando ? 2 : 1}"></th><th class="mt-num">Resueltas</th><th class="mt-num" data-tip="De la apertura a la resolución, de media.">MTTR</th>${cabeceraDeTramos(t)}</tr></thead>
      <tbody>${cuerpo}</tbody></table></div>`;
};
