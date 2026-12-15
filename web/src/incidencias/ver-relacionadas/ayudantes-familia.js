import { esc } from '../../ui/html.js';
import { arbolHtml } from './ayudantes-arbol.js';
import { BUSCAR_RECURRENCIA, FAMILIA, SIN_FAMILIA } from './constantes.js';

export const familiaHtml = (id, familia, mia, nueva) => `<section class="iss-family" data-marca="familia" data-issue="${esc(id)}">
      <h4 class="iss-sub">Familia</h4>
      ${familia ? arbolHtml(id, familia, mia) : `<p class="iss-empty" data-marca="sin-familia">${SIN_FAMILIA}</p>`}
      ${mia && nueva ? BUSCAR_RECURRENCIA : ''}
    </section>`;

export const repintarFamilia = (raiz, id, familia) => {
  const bloque = [...raiz.querySelectorAll(FAMILIA)].find((elemento) => elemento.dataset.issue === id);
  if (bloque) bloque.outerHTML = familiaHtml(id, familia, true, false);
};
