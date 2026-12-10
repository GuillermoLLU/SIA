import { esc } from '../../ui/html.js';
import { claramentePeor } from '../compartido/ayudantes-reglas.js';
import { cabeceraDeBloque } from '../compartido/ayudantes-tablas.js';
import { MINIMO_DE_INCIDENCIAS } from '../compartido/constantes-reglas.js';
import { ensanchar } from '../compartido/ayudantes-ancho.js';

const clic = (d, filtro) => {
  if (d[5] == null) return '';
  return filtro ? `data-f2="${filtro}|q:${d[5]}"` : `data-f="q:${d[5]}"`;
};

const celda = (contexto, s, filtro) => (d) => {
  const v = d[1](s), total = d[1](contexto.total), peor = s.n >= MINIMO_DE_INCIDENCIAS && claramentePeor(v, total, d[3]), c = clic(d, filtro);
  return `<td class="mt-num ${contexto.primeras.has(d) ? 'mt-gsep' : ''} ${peor ? 'mt-worse' : ''} ${c ? 'mt-clkc' : ''}" ${c} ${peor ? `data-tip="${esc(`Peor que el total: ${d[2](total)}`)}"` : ''}>${v == null ? '—' : d[2](v)}</td>`;
};

const celdas = (contexto, s, filtro) => contexto.datos.map(celda(contexto, s, filtro)).join('');

const filasDelBloque = (t, contexto) => ([cabeza, nota, cortes]) => cortes.filter(([, cumple]) => contexto.filas.some(cumple)).map(([nombre, cumple, filtro], j, todas) => `<tr class="${j ? '' : 'mt-gfirst'} ${t.focusCls(filtro)}">
      ${j ? '' : cabeceraDeBloque(cabeza, nota, todas.length)}<th class="mt-r mt-clk" data-f="${filtro}">${esc(nombre)}</th>${celdas(contexto, contexto.cifras(contexto.filas.filter(cumple)), filtro)}</tr>`).join('');

export const tablaDeCalidad = (t, filas0, bloques, grupos, cifras) => {
  const filas = ensanchar(t.m, filas0, bloques.flatMap(([, , cortes]) => cortes.map(([, , filtro]) => filtro))), datos = grupos.flatMap(([, d]) => d);
  const contexto = { filas, cifras, datos, primeras: new Set(grupos.map(([, d]) => d[0])), total: cifras(filas) };
  return `<div class="mt-tablewrap"><table class="mt-mx mt-qpivot"><colgroup><col style="width:10%"><col style="width:13%">${'<col>'.repeat(datos.length)}</colgroup><thead>
      <tr class="mt-cgrp"><th colspan="2"></th>${grupos.map(([g, d]) => `<th colspan="${d.length}">${g}</th>`).join('')}</tr>
      <tr><th colspan="2"></th>${datos.map((d) => `<th class="mt-num" ${d[4] ? `data-tip="${esc(d[4])}"` : ''}>${d[0]}</th>`).join('')}</tr></thead>
      <tbody>${bloques.map(filasDelBloque(t, contexto)).join('')}<tr class="mt-lead mt-lead-end"><th class="mt-r" colspan="2">Todas</th>${celdas(contexto, contexto.total, null)}</tr></tbody></table></div>`;
};
