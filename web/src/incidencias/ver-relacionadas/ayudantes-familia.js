import { esc } from '../../ui/html.js';
import { contenidoHtml } from './ayudantes-contenido.js';
import { BUSCAR_RECURRENCIA, FAMILIA } from './constantes.js';

export const familiaHtml = (id, familia, mia, nueva) => `<section class="iss-family${mia && nueva ? ' is-solo' : ''}" data-marca="familia" data-issue="${esc(id)}">
      ${mia && nueva ? BUSCAR_RECURRENCIA : contenidoHtml(id, familia, mia)}
    </section>`;

export const repintarFamilia = (raiz, id, familia) => {
  const bloque = [...raiz.querySelectorAll(FAMILIA)].find((elemento) => elemento.dataset.issue === id);
  if (bloque) bloque.outerHTML = familiaHtml(id, familia, true, false);
};
