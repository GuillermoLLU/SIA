import { esc } from '../../ui/html.js';
import { enPorcentaje, numero } from '../compartido/ayudantes-formato.js';
import { duenos } from './ayudantes-focos.js';
import { PARTE_DE_LOS_DUENOS } from './constantes.js';

const persona = (m, modulo, p) => `<span class="mt-own ${m.isSel('as', p.k) ? 'mt-sel' : ''}" data-f="as:${p.k}" data-tip="${esc(`${m.DIMS.as.label(p.k)}\n${numero(p.n)} de ${numero(modulo.n)} incidencias de ${m.DIMS.mo.label(modulo.k)}`)}">${esc(m.DIMS.as.label(p.k))} <b>${enPorcentaje(p.n / modulo.n)}</b></span>`;

const fila = (m, x) => `<tr class="mt-clk ${m.isSel('mo', x.k) ? 'mt-sel' : ''}" data-f="mo:${x.k}"><td>${esc(m.DIMS.mo.label(x.k))}</td><td class="mt-num">${numero(x.n)}</td><td class="mt-num">${x.people}</td><td class="mt-num">${x.n80}</td><td class="mt-owns">${x.top.map((p) => persona(m, x, p)).join('')}</td></tr>`;

export const tablaDeDuenos = (m, filas) => {
  const modulos = duenos(m, filas), parte = Math.round(PARTE_DE_LOS_DUENOS * 100);
  return modulos.length ? `<div class="mt-tablewrap"><table class="mt-owners" data-marca="duenos-de-los-modulos"><thead><tr><th>Módulo</th><th class="mt-num">Incidencias</th><th class="mt-num" data-tip="Personas con alguna incidencia del módulo.">Personas</th>
      <th class="mt-num" data-tip="Cuántas personas, de la que más lleva a la que menos, suman el ${parte} % de las incidencias del módulo.">Llevan el ${parte} %</th><th>Quién lleva más</th></tr></thead><tbody>${modulos.map((x) => fila(m, x)).join('')}</tbody></table></div>` : '<p class="mt-mut mt-small" data-marca="sin-duenos">Sin datos con estos filtros.</p>';
};
