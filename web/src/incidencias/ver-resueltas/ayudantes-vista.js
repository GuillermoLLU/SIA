import { esc } from '../../ui/html.js';
import { cuando } from '../compartido/ayudantes-fechas.js';
import { criticidadHtml, origenHtml, traspasadaHtml } from '../compartido/ayudantes-piezas.js';

export const filaHtml = (i) => `<button class="iss-item" data-id="${esc(i.id)}">
    <span class="iss-line">${criticidadHtml(i.priority)}<span class="iss-code">${esc(i.center || '—')}</span>${origenHtml(i)}${traspasadaHtml(i.transferred)}<span class="iss-when">${cuando(i.resolved)}</span></span>
    <span class="iss-text">${esc(i.text)}</span>
  </button>`;
