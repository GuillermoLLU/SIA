import { esc } from '../../ui/html.js';
import { cuandoIso } from './ayudantes-fechas.js';
import { CRITICIDAD } from './constantes.js';
import { INFO } from './constantes-iconos.js';

export const criticidadHtml = (p) => `<span class="iss-sev ${esc(p)}">${esc(CRITICIDAD[p] || p)}</span>`;

export const origenHtml = (i) => `<span class="iss-origin${i.sisu ? ' sisu' : ''}">${i.sisu ? 'SISU' : 'SGA'}</span>`;

export const traspasadaHtml = (t) => (t ? `<span class="iss-handed"><span class="iss-tag-handed">Traspasada</span><span class="iss-tip" data-marca="traspaso" tabindex="0" aria-label="De ${esc(t.from || 'alguien')}: ${esc(t.reason || 'sin motivo')}">${INFO}<span class="iss-tip-box" data-marca="caja-del-traspaso" role="tooltip"><b>${esc(t.from || 'Alguien')}</b> te la traspasó el ${cuandoIso(t.at)}${t.reason ? `<i>${esc(t.reason)}</i>` : ''}</span></span></span>` : '');
