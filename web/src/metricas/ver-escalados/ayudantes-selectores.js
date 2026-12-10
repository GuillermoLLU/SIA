import { esc } from '../../ui/html.js';
import { periodoEnPalabras } from '../compartido/ayudantes-periodo.js';
import { ABIERTAS_AHORA, AGRUPAR } from './constantes.js';

export const selectorDeModo = (m, modo) => `<div class="mt-seg mt-seg-sm" role="group" aria-label="Qué escalados">${[['now', 'Abiertas ahora', ABIERTAS_AHORA], ['past', 'Del periodo', `Lo escalado y resuelto en las fechas de arriba: ${periodoEnPalabras(m)}.`]]
  .map(([k, l, tip]) => { const on = (k === 'now') === modo.ahora; return `<button class="mt-seg-b ${on ? 'mt-on' : ''}" data-esc-mode="${k}" aria-pressed="${on}" data-tip="${esc(tip)}">${l}</button>`; }).join('')}</div>`;

export const agrupacionElegida = (ui) => AGRUPAR.find(([k]) => k === ui.escBy) || AGRUPAR[0];

export const selectorDeAgrupar = (dim) => `<div class="mt-esc-by"><span>Agrupar por</span><div class="mt-seg mt-seg-sm" role="group" aria-label="Agrupar lo escalado por">${AGRUPAR.map(([k, l]) => `<button class="mt-seg-b ${k === dim ? 'mt-on' : ''}" data-esc-by="${k}" aria-pressed="${k === dim}">${l}</button>`).join('')}</div></div>`;
