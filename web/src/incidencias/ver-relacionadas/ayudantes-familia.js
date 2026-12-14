import { esc } from '../../ui/html.js';
import { arbolHtml, formularioHtml } from './ayudantes-arbol.js';
import { FAMILIA, SIN_FAMILIA } from './constantes.js';

export const familiaHtml = (id, familia, mia) => `<section class="iss-family" data-marca="familia" data-issue="${esc(id)}">
      <h4 class="iss-sub">Familia</h4>
      ${familia ? arbolHtml(id, familia, mia) : `<p class="iss-empty" data-marca="sin-familia">${SIN_FAMILIA}</p>`}
      ${mia ? formularioHtml(id) : ''}
    </section>`;

export const repintarFamilia = (raiz, id, familia) => {
  const bloque = [...raiz.querySelectorAll(FAMILIA)].find((elemento) => elemento.dataset.issue === id);
  if (bloque) bloque.outerHTML = familiaHtml(id, familia, true);
};
