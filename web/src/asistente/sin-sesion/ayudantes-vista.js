import { esc } from '../../ui/html.js';
import { loQueDice } from './ayudantes-reglas.js';
import { ICONOS, PASADAS, TITULOS } from './constantes.js';

const botonHtml = ({ accion, texto }, indice) => `<button type="button" class="${indice ? 'cv-auth-link' : 'cv-auth-main'}" data-marca="${accion}-en-el-aviso" data-sesion="${accion}">${texto}</button>`;

const accionesHtml = (acciones) => (acciones.length ? `<div class="cv-auth-actions">${acciones.map(botonHtml).join('')}</div>` : '');

const detalleHtml = (detalle) => (detalle ? `<small class="cv-auth-detail">Copilot dice: ${esc(detalle)}</small>` : '');

const pasadaHtml = ({ estado }) => `<div class="cv-auth past" data-marca="aviso-pasado"><span>${PASADAS[estado]}</span></div>`;

const vivaHtml = (fila) => {
  const { texto, acciones, detalle } = loQueDice(fila);
  return `<div class="cv-auth" data-marca="aviso-sin-sesion"><span class="cv-auth-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONOS[fila.estado]}</svg></span><div class="cv-auth-title">${TITULOS[fila.estado]}</div><p>${texto}</p>${accionesHtml(acciones)}${detalleHtml(detalle)}</div>`;
};

export const tarjetaHtml = (fila) => (fila.viva ? vivaHtml : pasadaHtml)(fila);
