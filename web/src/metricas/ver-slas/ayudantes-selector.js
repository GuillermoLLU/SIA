import { esc } from '../../ui/html.js';
import { periodoEnPalabras } from '../compartido/ayudantes-periodo.js';
import { AHORA } from './constantes.js';

const boton = ([k, l, ayuda], ahora) => {
  const activo = (k === 'now') === ahora;
  return `<button class="mt-seg-b ${activo ? 'mt-on' : ''}" data-sla-mode="${k}" aria-pressed="${activo}" data-tip="${esc(ayuda)}">${l}</button>`;
};

export const selectorDeSlas = (t, ahora) => (t.ui.periodOnly ? '' : `<div class="mt-seg mt-seg-sm" role="group" aria-label="Qué SLAs" data-marca="modo-de-slas">${[['now', 'Abiertas ahora', AHORA], ['past', 'Del periodo', `Lo recibido en las fechas de arriba: ${periodoEnPalabras(t.m)}.`]].map((b) => boton(b, ahora)).join('')}</div>`);
