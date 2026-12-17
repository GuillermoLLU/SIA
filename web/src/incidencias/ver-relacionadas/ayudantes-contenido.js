import { arbolHtml } from './ayudantes-arbol.js';
import { vaSola } from './ayudantes-reglas.js';
import { BUSCAR_RELACIONES, SIN_FAMILIA } from './constantes.js';

export const contenidoHtml = (id, familia, mia) => (vaSola(familia, mia) ? BUSCAR_RELACIONES : `<h4 class="iss-sub">Familia</h4>
      ${familia ? arbolHtml(id, familia, mia) : `<p class="iss-empty" data-marca="sin-familia">${SIN_FAMILIA}</p>`}`);
