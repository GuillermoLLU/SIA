import { esc } from '../../ui/html.js';
import { esfuerzoQueVa, nombreDelModelo, opcionesDelEsfuerzo, opcionesDelModelo } from './ayudantes-reglas.js';

const opcionHtml = ({ etiqueta, pista, elegida, orden }) => `<button type="button" class="cv-menu-choice${elegida ? ' on' : ''}" data-marca="opcion-del-menu" data-orden="${esc(orden)}" aria-pressed="${elegida}"><i></i><span class="cv-menu-name">${esc(etiqueta)}</span>${pista ? `<small>${esc(pista)}</small>` : ''}</button>`;

const apartadoHtml = ({ etiqueta, opciones }) => `<div class="cv-menu-section">${etiqueta ? `<div class="cv-menu-group">${esc(etiqueta)}</div>` : ''}${opciones.map(opcionHtml).join('')}</div>`;

const menuHtml = (titulo, loQueVa, apartados) => `<div class="cv-menu-head"><b>${titulo}</b><small>${esc(loQueVa)}</small></div>${apartados.map(apartadoHtml).join('')}`;

export const menuDelModeloHtml = (meta) => menuHtml('Modelo del chat', nombreDelModelo(meta), opcionesDelModelo(meta));

export const menuDelEsfuerzoHtml = (meta) => menuHtml('Esfuerzo al pensar', esfuerzoQueVa(meta), opcionesDelEsfuerzo(meta));
