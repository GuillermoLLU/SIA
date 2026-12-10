import { esc } from '../../ui/html.js';
import { enPorcentaje } from '../compartido/ayudantes-formato.js';
import { filasPorMes } from '../compartido/ayudantes-tablas.js';
import { paresResueltos, partesDelMes, peorQue, resuelta, valorDe } from './ayudantes-resolucion.js';
import { COLUMNA_DE_RESUELTAS, COLUMNAS_DE_RESOLUCION, DATOS_DEL_MES, MES_A_MES, PRIMEROS_DEL_MES } from './constantes-columnas.js';
import { tablaDeComparar } from '../compartido/ayudantes-comparar.js';
import { mesesComoFilas } from '../compartido/ayudantes-filas.js';
import { ensanchar } from '../compartido/ayudantes-ancho.js';
import { tabla } from '../compartido/ayudantes-tablas.js';

const celda = (x, total, d) => {
  const v = valorDe(x, d), peor = peorQue(x, d, v, total);
  return `<td class="mt-num ${PRIMEROS_DEL_MES.has(d) ? 'mt-gsep' : ''} ${peor ? 'mt-worse' : ''}" ${peor ? `data-tip="${esc(`Peor que el total: ${d[3](valorDe(total, d))}`)}"` : ''}>${v == null ? '—' : d[3](v)}</td>`;
};

export const tablaMesAMes = (t, filas) => {
  const partes = partesDelMes(t.m), total = partes(filas), cuerpo = filasPorMes(t, filas, (l) => DATOS_DEL_MES.map((d) => celda(partes(l), total, d)).join(''), 'td', false);
  return `<div class="mt-res-month" data-marca="resolucion-mes-a-mes">${tabla('Mes de apertura', DATOS_DEL_MES.map((d) => [d[0], d[5]]), `${cuerpo}<tr class="mt-tot"><td>Total</td>${DATOS_DEL_MES.map((d) => celda(total, total, d)).join('')}</tr>`, MES_A_MES.map(([g, d]) => [g, d.length]))}</div>`;
};

export const mesAMesComparado = (t, filas) => {
  const { m } = t, porLado = m.bySide(ensanchar(t.m, filas, ['month:0']).filter(resuelta(m)));
  const filasDeLaTabla = mesesComoFilas(t.m).map(([label, cumple, filtro]) => ({ label, x: paresResueltos(m, porLado.map((l) => l.filter(cumple))), cls: `mt-clk ${t.focusCls(filtro)}`, attrs: `data-f="${filtro}"` }));
  filasDeLaTabla.push({ label: 'Total', x: paresResueltos(m, porLado), cls: 'mt-tot' });
  return tablaDeComparar(t.m, 'Mes de apertura', [COLUMNA_DE_RESUELTAS, ...COLUMNAS_DE_RESOLUCION,
    ['Más de 168 h', (s) => (s.resolved ? s.w7 : null), (v) => enPorcentaje(v), 'low', 'De las resueltas, las que tardaron más de 168 h.'],
    ['Escaladas', (s) => (s.resolved ? s.vend : null), (v) => enPorcentaje(v), null, 'De las resueltas, las que han estado en Pendiente de un tercero.']], filasDeLaTabla);
};
