import { arbolHtml } from './ayudantes-arbol.js';
import { seBuscaMas } from './ayudantes-reglas.js';
import { BUSCAR_RECURRENCIA, SIN_FAMILIA } from './constantes.js';

export const contenidoHtml = (id, familia, mia) => `<h4 class="iss-sub">Familia</h4>
      ${familia ? arbolHtml(id, familia, mia) : `<p class="iss-empty" data-marca="sin-familia">${SIN_FAMILIA}</p>`}
      ${seBuscaMas(familia, mia) ? BUSCAR_RECURRENCIA : ''}`;
