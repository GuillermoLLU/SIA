import { esc } from '../../ui/html.js';
import { claramentePeor } from '../compartido/ayudantes-reglas.js';
import { filasPorMes } from '../compartido/ayudantes-tablas.js';
import { MINIMO_DE_INCIDENCIAS } from '../compartido/constantes-reglas.js';
import { columnasDelMes } from './ayudantes-columnas.js';
import { cifrasDeSla } from './ayudantes-sla.js';
import { tabla } from '../compartido/ayudantes-tablas.js';

const celda = (s, total, d, primeras) => {
  const v = d[1](s), w = d[1](total), peor = s.n >= MINIMO_DE_INCIDENCIAS && claramentePeor(v, w, d[3]);
  return `<td class="mt-num ${primeras.has(d) ? 'mt-gsep' : ''} ${peor ? 'mt-worse' : ''}" ${peor ? `data-tip="${esc(`Peor que el total: ${d[2](w)}`)}"` : ''}>${v == null ? '—' : d[2](v)}</td>`;
};

export const tablaMesAMes = (t, filas) => {
  const columnas = columnasDelMes(t.m), datos = columnas.flatMap(([, d]) => d), primeras = new Set(columnas.map(([, d]) => d[0])), cifras = cifrasDeSla(t.m), total = cifras(filas);
  const celdas = (s) => datos.map((d) => celda(s, total, d, primeras)).join('');
  return `<div class="mt-res-month" data-marca="slas-mes-a-mes">${tabla('Mes de apertura', datos.map((d) => [d[0], d[4]]), `${filasPorMes(t, filas, (l) => celdas(cifras(l)), 'td', true)}<tr class="mt-tot"><td>Total</td>${celdas(total)}</tr>`, columnas.map(([g, d]) => [g, d.length]))}</div>`;
};
