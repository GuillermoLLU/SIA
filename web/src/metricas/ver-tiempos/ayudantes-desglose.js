import { esc } from '../../ui/html.js';
import { duracion, enPorcentaje, numero } from '../compartido/ayudantes-formato.js';
import { tiemposPorGrupo } from './ayudantes-grupos.js';
import { selectorDelDesglose } from './ayudantes-selector.js';
import { DESGLOSES, LEYENDA_DE_LOS_TRAMOS, LOS_PRIMEROS, PARTES } from './constantes.js';

const filaDelResto = (resto, plural) => {
  const suma = resto.reduce((s, r) => s + r.total, 0), cuantas = resto.reduce((s, r) => s + r.n, 0);
  return { k: null, label: `Resto (${numero(resto.length)} ${plural})`, n: cuantas, total: suma, mean: suma / cuantas, parts: PARTES.map((_, j) => resto.reduce((s, r) => s + r.parts[j] * r.n, 0) / cuantas) };
};

const barra = (r, etiqueta, max) => `<span class="mt-mo-bar" style="width:${(r.total / max * 100).toFixed(1)}%">${r.parts.map((v, j) => `<i class="mt-svc-${PARTES[j][1]}" style="flex-grow:${(v * r.n).toFixed(1)}" data-tip="${esc(`${etiqueta}
${PARTES[j][0]}: ${duracion(v * r.n)} en total, ${duracion(v)} de media`)}"></i>`).join('')}</span>`;

const clase = (m, dim, r) => {
  if (r.k == null) return 'mt-mut ';
  if (m.isSel(dim, r.k)) return 'mt-clk mt-sel';
  return m.anySel(dim) ? 'mt-clk mt-off' : 'mt-clk ';
};

const fila = (m, desglose, r) => {
  const { dim, total, max } = desglose, etiqueta = r.label || m.DIMS[dim].label(r.k);
  return `<tr class="${clase(m, dim, r)}" ${r.k != null ? `data-f="${dim}:${r.k}"` : ''}><th class="mt-r" title="${esc(etiqueta)}">${esc(etiqueta)}</th>
        <td class="mt-num">${numero(r.n)}</td><td class="mt-num"><b>${duracion(r.total)}</b></td><td class="mt-num">${enPorcentaje(r.total / total, 1)}</td><td class="mt-mo-cell">${barra(r, etiqueta, max)}</td>
        <td class="mt-num">${duracion(r.mean)}</td>${r.parts.map((v) => `<td class="mt-num">${duracion(v)}</td>`).join('')}</tr>`;
};

const cabecera = (dim, modo) => `<tr><th>${DESGLOSES.find(([k]) => k === dim)[1]}</th><th class="mt-num">${modo.Nombre}</th><th class="mt-num" data-tip="La suma del tiempo de sus incidencias: lo que nos ocupa ese módulo.">Tiempo total</th><th class="mt-num">% del tiempo</th><th></th>
      <th class="mt-num" data-tip="${modo.media}">Media</th>${PARTES.map(([l, cls]) => `<th class="mt-num"><i class="mt-dn-sw mt-svc-${cls}"></i>${l}</th>`).join('')}</tr>`;

const filaDelTotal = ({ rows, total, n }) => `<tr class="mt-tot"><th class="mt-r">Total</th><td class="mt-num">${numero(n)}</td><td class="mt-num"><b>${duracion(total)}</b></td><td class="mt-num">100 %</td><td></td><td class="mt-num">${duracion(total / n)}</td>${PARTES.map((_, j) => `<td class="mt-num">${duracion(rows.reduce((s, r) => s + r.parts[j] * r.n, 0) / n)}</td>`).join('')}</tr>`;

const filasDelDesglose = (t, filas, modo, dim) => {
  const { m } = t;
  if (modo.ahora) return m.bySide(m.today(false, dim))[m.CO()[0]];
  return m.bySide(m.anySel(dim) ? m.rows(dim) : filas)[m.CO()[0]];
};

export const tarjetaDelDesglose = (t, filas, modo) => {
  const { m } = t, [dim, , titulo, plural, que] = DESGLOSES.find(([k]) => k === t.ui.timesBy) || DESGLOSES[0], eleccion = selectorDelDesglose(dim);
  const tiempos = tiemposPorGrupo(m, filasDelDesglose(t, filas, modo, dim), modo, dim);
  if (!tiempos.rows.length) return t.ch.card(titulo, `${eleccion}<p class="mt-mut mt-small">${modo.nada} con estos filtros.</p>`, { span: 's12' });
  const primeros = tiempos.rows.slice(0, LOS_PRIMEROS), resto = tiempos.rows.slice(LOS_PRIMEROS), desglose = { dim, total: tiempos.total, max: primeros[0].total || 1 };
  const deQuien = m.CMP() ? ` Comparando, de ${esc(t.name(m.CO()[0]))}.` : '';
  return t.ch.card(titulo, `${eleccion}${LEYENDA_DE_LOS_TRAMOS}<div class="mt-tablewrap"><table class="mt-list mt-mo-times" data-marca="tiempos-por-${dim}"><thead>${cabecera(dim, modo)}</thead><tbody>${primeros.map((r) => fila(m, desglose, r)).join('')}${resto.length ? fila(m, desglose, filaDelResto(resto, plural)) : ''}${filaDelTotal(tiempos)}</tbody></table></div>`,
    { span: 's12', sub: `${que}: el tiempo de sus incidencias ${modo.nombre}, sumado, de más a menos, con su parte del total; la media y en qué se le va el tiempo, de media por incidencia. Los ${LOS_PRIMEROS} con más tiempo; el resto, en una fila. Clic en ${dim === 'mo' ? 'un módulo' : 'un centro'} para filtrar.${deQuien}` });
};
