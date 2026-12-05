import { esc } from '../../ui/html.js';
import { duracion, enPorcentaje, numero } from '../compartido/ayudantes-formato.js';
import { tiemposPorProblema } from './ayudantes-grupos.js';

const fila = (m, problemas, r) => {
  const etiqueta = m.DIMS.pc.label(r.k), modulos = r.modules.map(([k, c]) => `${m.DIMS.mo.label(k)} ${numero(c)}`).join(' · ');
  return `<tr class="mt-clk ${r.k ? '' : 'mt-mut'} ${m.isSel('pc', r.k) ? 'mt-sel' : ''}" data-f="pc:${r.k}"><th class="mt-r" title="${esc(etiqueta)}">${esc(etiqueta)}</th>
        <td class="mt-num"><b>${numero(r.n)}</b></td><td class="mt-num">${enPorcentaje(r.n / problemas.n, 1)}</td><td class="mt-blist-bar"><i class="mt-c${m.CO()[0]}" style="width:${(r.n / problemas.maximo * 100).toFixed(1)}%"></i></td>
        <td class="mt-num">${duracion(r.total)}</td><td class="mt-num">${enPorcentaje(r.total / problemas.total, 1)}</td><td class="mt-num">${duracion(r.mean)}</td><td class="mt-mut mt-small" title="${esc(modulos)}">${esc(modulos)}</td></tr>`;
};

const tabla = (t, modo, problemas) => {
  const cabecera = `<tr><th>Problema</th><th class="mt-num">${modo.Nombre}</th><th class="mt-num">%</th><th></th><th class="mt-num" data-tip="La suma de su tiempo: lo que nos ocupa.">Tiempo total</th><th class="mt-num">% del tiempo</th><th class="mt-num">Media</th><th>Módulos principales</th></tr>`;
  const deQuien = t.m.CMP() ? ` Comparando, de ${esc(t.name(t.m.CO()[0]))}.` : '';
  return t.ch.card('Problemas comunes', `<div class="mt-tablewrap"><table class="mt-list mt-pc-times" data-marca="problemas-comunes"><thead>${cabecera}</thead><tbody>${problemas.rows.map((r) => fila(t.m, problemas, r)).join('')}${problemas.none ? fila(t.m, problemas, problemas.none) : ''}</tbody></table></div>`,
    { span: 's12', sub: `Qué problemas afectan más, de las incidencias ${modo.nombre}: cada una, en su problema según lo que dice el centro al abrirla y su título (por palabras clave, en varios idiomas; las que no encajan, en «Sin clasificar», al final). De más a menos incidencias, con su tiempo y los módulos donde más pasa. Clic en un problema para filtrar.${deQuien}` });
};

export const tarjetaDeProblemas = (t, filas, modo) => {
  const { m } = t;
  if (!m.C.pc) return t.ch.card('Problemas comunes', '<p class="mt-note">Faltan los problemas comunes: reinicia SIA para que el bridge los calcule.</p>', { span: 's12' });
  const problemas = tiemposPorProblema(m, m.bySide(modo.ahora ? m.today() : filas)[m.CO()[0]], modo);
  if (!problemas.n) return t.ch.card('Problemas comunes', `<p class="mt-mut mt-small">${modo.nada} con estos filtros.</p>`, { span: 's12' });
  return tabla(t, modo, { ...problemas, maximo: problemas.rows[0]?.n || 1 });
};
