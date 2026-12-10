import { esc } from '../../ui/html.js';
import { duracion, enPorcentaje, numero } from '../compartido/ayudantes-formato.js';
import { cabeceraDeBloque } from '../compartido/ayudantes-tablas.js';
import { mediaORaya, resuelta } from './ayudantes-resolucion.js';
import { ESTADOS } from './constantes.js';
import { filasPorPrioridad, filasPorTarjeta } from '../compartido/ayudantes-filas.js';
import { ensanchar } from '../compartido/ayudantes-ancho.js';

const barra = (s, total) => `<div class="mt-hbar">${s.rt.map((v, k) => `<i class="mt-time${k}" style="width:${(v / total * 100).toFixed(1)}%" data-tip="${esc(`${ESTADOS[k][0]}: ${enPorcentaje(v / total, 1)} del tiempo`)}"></i>`).join('')}</div>`;

const celdas = (m, l) => {
  const s = m.stats(l), total = s.rt.reduce((a, b) => a + b, 0) || 1;
  return `<td class="mt-num">${numero(s.resolved)}</td><td class="mt-num"><b>${mediaORaya(s)}</b></td>${ESTADOS.map((_, k) => `<td class="mt-num">${duracion(s.resolved ? s.rt[k] / s.resolved : null)}</td>`).join('')}
        <td class="mt-tbar">${s.resolved ? barra(s, total) : ''}</td>`;
};

const filasDelBloque = (t, R, [titulo, nota, definiciones]) => definiciones.filter(([, cumple]) => R.some(cumple)).map(([etiqueta, cumple, filtro], j, todas) => `<tr class="mt-clk ${j ? '' : 'mt-gfirst'} ${t.focusCls(filtro)}" data-f="${filtro}">
      ${j ? '' : cabeceraDeBloque(titulo, nota, todas.length)}<th class="mt-r">${esc(etiqueta)}</th>${celdas(t.m, R.filter(cumple))}</tr>`).join('');

export const tablaDelTiempo = (t, filas0) => {
  const filas = ensanchar(t.m, filas0, ['pr:0', 'es:0', 'tj:0']), R = filas.filter(resuelta(t.m));
  const bloques = [['Prioridad', '', filasPorPrioridad(t.m)],
    ['Escalado', '', [['Sin escalar', (i) => !t.escd(i), 'es:0'], ['Escaladas', t.escd, 'es:1']]],
    ['Tarjeta', 'Una PRIO cuenta también en su SGA o SISU.', filasPorTarjeta(t.m)]];
  return `<div class="mt-legend">${ESTADOS.map(([l, x], k) => `<span data-tip="${esc(x)}"><i class="mt-time${k}"></i>${l}</span>`).join('')}</div>
      <div class="mt-tablewrap"><table class="mt-mx mt-restime" data-marca="en-que-se-va-el-tiempo"><colgroup><col style="width:10%"><col style="width:12%"><col style="width:7%"><col style="width:8%">${'<col style="width:8%">'.repeat(5)}<col></colgroup>
      <thead><tr><th colspan="2"></th><th class="mt-num">Resueltas</th><th class="mt-num" data-tip="De la apertura a la resolución, de media.">MTTR</th>${ESTADOS.map(([l, x]) => `<th class="mt-num" data-tip="${esc(`${x} Media por resuelta.`)}">${l}</th>`).join('')}<th>Reparto del tiempo</th></tr></thead>
      <tbody>${bloques.map((b) => filasDelBloque(t, R, b)).join('')}<tr class="mt-lead mt-lead-end"><th class="mt-r" colspan="2">Todas las resueltas</th>${celdas(t.m, R)}</tr></tbody></table></div>`;
};
