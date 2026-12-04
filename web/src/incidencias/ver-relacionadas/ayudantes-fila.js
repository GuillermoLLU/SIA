import { esc } from '../../ui/html.js';
import { cuandoIso, hace } from '../compartido/ayudantes-fechas.js';
import { CRITICIDAD } from '../compartido/constantes.js';
import { INFO } from './constantes-iconos.js';

const criticidadHtml = (p) => `<span class="iss-sev ${esc(p)}">${esc(CRITICIDAD[p] || p)}</span>`;

const origenHtml = (i) => `<span class="iss-origin${i.sisu ? ' sisu' : ''}">${i.sisu ? 'SISU' : 'SGA'}</span>`;

const traspasadaHtml = (t) => (t ? `<span class="iss-handed"><span class="iss-tag-handed">Traspasada</span><span class="iss-tip" tabindex="0" aria-label="De ${esc(t.from || 'alguien')}: ${esc(t.reason || 'sin motivo')}">${INFO}<span class="iss-tip-box" role="tooltip"><b>${esc(t.from || 'Alguien')}</b> te la traspasó el ${cuandoIso(t.at)}${t.reason ? `<i>${esc(t.reason)}</i>` : ''}</span></span></span>` : '');

export const filaHtml = (i, ahora) => `<button class="iss-item" data-id="${esc(i.id)}">
    <span class="iss-line">${criticidadHtml(i.priority)}<span class="iss-code">${esc(i.center || '—')}</span>${origenHtml(i)}${traspasadaHtml(i.transferred)}<span class="iss-when">hace ${hace(i.reported, ahora)}</span></span>
    <span class="iss-text">${esc(i.text)}</span>
  </button>`;
