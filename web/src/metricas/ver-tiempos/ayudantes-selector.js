import { esc } from '../../ui/html.js';
import { periodoEnPalabras } from '../compartido/ayudantes-periodo.js';
import { DESGLOSES } from './constantes.js';

const boton = ([k, l, ayuda], ahora) => {
  const activo = (k === 'now') === ahora;
  return `<button class="mt-seg-b ${activo ? 'mt-on' : ''}" data-times-mode="${k}" aria-pressed="${activo}" data-tip="${esc(ayuda)}">${l}</button>`;
};

export const selectorDeTiempos = (m, modo) => `<div class="mt-seg mt-seg-sm" role="group" aria-label="Qué tiempos" data-marca="modo-de-los-tiempos">${[['now', 'Abiertas ahora', 'Lo que sigue abierto, a fecha de la última carga: lo que llevan hasta hoy. No depende de las fechas de arriba.'], ['past', 'Del periodo', `Lo resuelto de lo recibido en las fechas de arriba: ${periodoEnPalabras(m)}.`]]
  .map((b) => boton(b, modo.ahora)).join('')}</div>`;

export const selectorDelDesglose = (dim) => `<div class="mt-evo-picks"><div class="mt-seg mt-seg-sm" role="group" aria-label="Desglose por">${DESGLOSES.map(([k, l]) => `<button class="mt-seg-b ${k === dim ? 'mt-on' : ''}" data-times-by="${k}" aria-pressed="${k === dim}">${l}</button>`).join('')}</div></div>`;
