import { nodoHtml, quitarHtml } from './ayudantes-nodo.js';
import { sePuedeQuitar } from './ayudantes-reglas.js';

export const hijaHtml = (id, familia, hija, mia) => `<li class="iss-tree-child">
          ${nodoHtml(hija, id, 'hija', '', mia && sePuedeQuitar(id, familia, hija) ? quitarHtml(id, hija) : '')}
        </li>`;
