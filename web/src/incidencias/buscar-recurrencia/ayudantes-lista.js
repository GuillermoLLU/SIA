import { fichaHtml } from './ayudantes-ficha.js';

export const listaHtml = (candidatas, tipo, nombre, vacia) => (candidatas.length
  ? `<div class="iss-rec-list" data-marca="candidatas">${candidatas.map((candidata) => fichaHtml(candidata, tipo, nombre)).join('')}</div>`
  : `<p class="iss-empty" data-marca="sin-candidatas">${vacia}</p>`);
