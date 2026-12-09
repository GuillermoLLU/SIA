import { esc } from '../../ui/html.js';
import { claramentePeor } from '../compartido/ayudantes-reglas.js';
import { cabeceraDeBloque } from '../compartido/ayudantes-tablas.js';
import { MINIMO_DE_INCIDENCIAS } from '../compartido/constantes-reglas.js';
import { SEGUN_COMO_SALE } from './constantes-calidad.js';
import { SIN_IA } from '../compartido/constantes-ia.js';
import { ensanchar } from '../compartido/ayudantes-ancho.js';

const celda = (contexto, s) => (d) => {
  const v = d[1](s), total = d[1](contexto.total), peor = s.n >= MINIMO_DE_INCIDENCIAS && claramentePeor(v, total, d[3]);
  return `<td class="mt-num ${contexto.primeras.has(d) ? 'mt-gsep' : ''} ${peor ? 'mt-worse' : ''} "  ${peor ? `data-tip="${esc(`Peor que el total: ${d[2](total)}`)}"` : ''}>${v == null ? '—' : d[2](v)}</td>`;
};

const celdas = (contexto, s) => contexto.datos.map(celda(contexto, s)).join('');

const filasDelBloque = (t, contexto) => ([cabeza, nota, cortes]) => cortes.filter(([, cumple]) => contexto.filas.some(cumple)).map(([nombre, cumple, filtro], j, todas) => `<tr class="${j ? '' : 'mt-gfirst'} ${t.focusCls(filtro)}">
      ${j ? '' : cabeceraDeBloque(cabeza, nota, todas.length)}<th class="mt-r mt-clk" data-f="${filtro}">${esc(nombre)}</th>${celdas(contexto, contexto.cifras(contexto.filas.filter(cumple)))}</tr>`).join('');

const cortesDeIa = (t) => [['Con IA', '', [0, 1, 2].map((k) => [t.m.DIMS.ia.label(k), (i) => t.m.DIMS.ia.get(i) === k, `ia:${k}`])], ['Sin IA', '', [['Sin IA', (i) => t.m.DIMS.ia.get(i) === SIN_IA, `ia:${SIN_IA}`]]]];

export const tablaDeCalidad = (t, filas0) => {
  const bloques = cortesDeIa(t);
  const filas = ensanchar(t.m, filas0, bloques.flatMap(([, , cortes]) => cortes.map(([, , filtro]) => filtro))), datos = SEGUN_COMO_SALE.flatMap(([, d]) => d);
  const contexto = { filas, cifras: t.m.stats, datos, primeras: new Set(SEGUN_COMO_SALE.map(([, d]) => d[0])), total: t.m.stats(filas) };
  return `<div class="mt-tablewrap"><table class="mt-mx mt-qpivot"><colgroup><col style="width:10%"><col style="width:13%">${'<col>'.repeat(datos.length)}</colgroup><thead>
      <tr class="mt-cgrp"><th colspan="2"></th>${SEGUN_COMO_SALE.map(([g, d]) => `<th colspan="${d.length}">${g}</th>`).join('')}</tr>
      <tr><th colspan="2"></th>${datos.map((d) => `<th class="mt-num" ${d[4] ? `data-tip="${esc(d[4])}"` : ''}>${d[0]}</th>`).join('')}</tr></thead>
      <tbody>${bloques.map(filasDelBloque(t, contexto)).join('')}<tr class="mt-lead mt-lead-end"><th class="mt-r" colspan="2">Todas</th>${celdas(contexto, contexto.total)}</tr></tbody></table></div>`;
};
