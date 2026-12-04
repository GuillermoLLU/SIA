import { esc } from '../../ui/html.js';
import { criticidadHtml, origenHtml, traspasadaHtml } from '../compartido/ayudantes-piezas.js';
import { hace } from '../compartido/ayudantes-fechas.js';

export const filaHtml = (i, ahora) => `<button class="iss-item" data-id="${esc(i.id)}">
    <span class="iss-line">${criticidadHtml(i.priority)}<span class="iss-code">${esc(i.center || '—')}</span>${origenHtml(i)}${traspasadaHtml(i.transferred)}<span class="iss-when">hace ${hace(i.reported, ahora)}</span></span>
    <span class="iss-text">${esc(i.text)}</span>
  </button>`;
