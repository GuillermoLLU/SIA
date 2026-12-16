import { fichaHtml } from './ayudantes-ficha.js';

export const listaHtml = (candidatas, nombre, vacia) => (candidatas.length
  ? `<div class="iss-grp-list" data-marca="candidatas">${candidatas.map((candidata) => fichaHtml(candidata, nombre)).join('')}</div>`
  : `<p class="iss-empty" data-marca="sin-candidatas">${vacia}</p>`);
