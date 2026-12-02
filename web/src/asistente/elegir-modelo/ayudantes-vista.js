import { esc } from '../../ui/html.js';
import { apartadosDe, loQueVa } from './ayudantes-reglas.js';
import { TITULOS } from './constantes.js';

const opcionHtml = ({ etiqueta, pista, elegida, orden }) => `<button type="button" class="cv-menu-choice${elegida ? ' on' : ''}" data-marca="opcion-del-menu" data-orden="${esc(orden)}" aria-pressed="${elegida}"><i></i><span class="cv-menu-name">${esc(etiqueta)}</span>${pista ? `<small>${esc(pista)}</small>` : ''}</button>`;

const apartadoHtml = ({ etiqueta, opciones }) => `<div class="cv-menu-section">${etiqueta ? `<div class="cv-menu-group">${esc(etiqueta)}</div>` : ''}${opciones.map(opcionHtml).join('')}</div>`;

export const menuHtml = (que, meta) => `<div class="cv-menu-head"><b>${TITULOS[que]}</b><small>${esc(loQueVa(que, meta))}</small></div>${apartadosDe(que, meta).map(apartadoHtml).join('')}`;
