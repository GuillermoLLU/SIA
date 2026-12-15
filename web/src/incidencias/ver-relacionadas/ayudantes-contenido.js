import { arbolHtml } from './ayudantes-arbol.js';
import { SIN_FAMILIA } from './constantes.js';

export const contenidoHtml = (id, familia, mia) => `<h4 class="iss-sub">Familia</h4>
      ${familia ? arbolHtml(id, familia, mia) : `<p class="iss-empty" data-marca="sin-familia">${SIN_FAMILIA}</p>`}`;
