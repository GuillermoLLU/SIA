import { esc } from '../../ui/html.js';
import { nodoHtml, quitarHtml } from './ayudantes-nodo.js';
import { sePuedeQuitar } from './ayudantes-reglas.js';
import { ORIGEN } from './constantes.js';

export const hijaHtml = (id, familia, hija, mia) => `<li class="iss-tree-child">
          ${nodoHtml(hija, id, 'hija', `<span class="iss-node-tag" data-origen="${esc(hija.source)}">${esc(ORIGEN[hija.source] || hija.source)}</span>`)}
          ${mia && sePuedeQuitar(id, familia, hija) ? quitarHtml(id, hija) : ''}
        </li>`;
