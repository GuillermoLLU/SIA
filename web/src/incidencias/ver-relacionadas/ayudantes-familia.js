import { esc } from '../../ui/html.js';
import { contenidoHtml } from './ayudantes-contenido.js';
import { deLaIssue } from './ayudantes-dom.js';
import { BUSCAR_RECURRENCIA, FAMILIA, RESTO } from './constantes.js';

export const familiaHtml = (id, familia, mia, nueva) => `<section class="iss-family" data-marca="familia" data-issue="${esc(id)}">
      ${mia && nueva ? BUSCAR_RECURRENCIA : contenidoHtml(id, familia, mia)}
    </section>`;

export const repintarFamilia = (raiz, id, familia) => {
  const bloque = deLaIssue(raiz, FAMILIA, id);
  if (!bloque) return;
  bloque.outerHTML = familiaHtml(id, familia, true, false);
  deLaIssue(raiz, RESTO, id).hidden = false;
};
