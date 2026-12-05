import { esc } from '../../ui/html.js';
import { duracion, enPorcentaje, numero } from '../compartido/ayudantes-formato.js';
import { conRebotes, enPendiente, estaEsperandoAlCliente, hayNotas, media, sinReclamar } from './ayudantes-pendiente.js';
import { LOS_PRIMEROS, NADA_PENDIENTE, SIN_DATO } from './constantes.js';

const pendientesDe = (m, sinFiltro) => m.bySide(m.today(false, sinFiltro))[m.CO()[0]].filter((i) => estaEsperandoAlCliente(m, i));

const cuantas = (m, filas, cumple) => (hayNotas(m) ? numero(filas.filter((i) => cumple(m, i)).length) : SIN_DATO);

const celdas = (m, total, filas) => [`<td class="mt-num">${numero(filas.length)}</td><td class="mt-num mt-mut">${enPorcentaje(filas.length / total.length)}</td>`,
  `<td class="mt-num">${duracion(media(filas, (i) => enPendiente(m, i)))}</td>`,
  `<td class="mt-num">${cuantas(m, filas, sinReclamar)}</td><td class="mt-num">${cuantas(m, filas, conRebotes)}</td>`,
  `<td class="mt-num">${duracion(media(filas, (i) => m.SNAP - m.C.rep[i]))}</td>`].join('');

const fila = (m, dim, total, x) => `<tr class="mt-clk ${m.isSel(dim, x.k) ? 'mt-sel' : m.anySel(dim) ? 'mt-off' : ''}" data-f="${dim}:${x.k}"><th class="mt-r" title="${esc(m.DIMS[dim].label(x.k))}">${esc(m.DIMS[dim].label(x.k))}</th>${celdas(m, total, x.rows)}</tr>`;

const tabla = (m, dim, nombre, total) => {
  const grupos = m.group(dim, total, true), resto = grupos.slice(LOS_PRIMEROS).flatMap((x) => x.rows);
  return `<div class="mt-tablewrap"><table class="mt-cli-g" data-marca="pendientes-por-${dim}"><thead><tr><th>${esc(nombre)}</th><th class="mt-num">Incidencias</th><th class="mt-num">%</th>
      <th class="mt-num" data-tip="Lo que llevan en Pendiente de cliente, sumando todas las veces, de media.">En pendiente</th>
      <th class="mt-num" data-tip="Sin nota pública nuestra en las últimas 24 horas (o sin ninguna).">Sin reclamar &gt; 24 h</th>
      <th class="mt-num" data-tip="Las que han pasado a Pendiente de cliente 2 veces o más.">Rebotes</th>
      <th class="mt-num" data-tip="Lo que llevan abiertas, de media.">Antigüedad</th></tr></thead><tbody>
      ${grupos.slice(0, LOS_PRIMEROS).map((x) => fila(m, dim, total, x)).join('')}${resto.length ? `<tr class="mt-mut"><th class="mt-r">Resto (${numero(grupos.length - LOS_PRIMEROS)})</th>${celdas(m, total, resto)}</tr>` : ''}
      <tr class="mt-tot"><th class="mt-r">Total</th>${celdas(m, total, total)}</tr></tbody></table></div>`;
};

export const porGrupo = (t, dim, titulo, nombre) => {
  const total = pendientesDe(t.m, dim), deQuien = t.m.CMP() ? ` Comparando, de ${esc(t.name(t.m.CO()[0]))}.` : '';
  return t.ch.card(titulo, total.length ? tabla(t.m, dim, nombre, total) : NADA_PENDIENTE, { span: 's6', sub: `Los ${LOS_PRIMEROS} ${nombre === 'Módulo' ? 'módulos' : 'centros'} con más pendientes de cliente; «Resto», los demás.${deQuien} Clic en una fila para filtrar.` });
};
