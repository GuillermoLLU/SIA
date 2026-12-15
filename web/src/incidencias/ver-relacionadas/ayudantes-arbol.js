import { hijaHtml } from './ayudantes-hija.js';
import { nodoHtml } from './ayudantes-nodo.js';

export const arbolHtml = (id, familia, mia) => `<div class="iss-tree" data-marca="arbol">
        ${nodoHtml(familia.parent, id, 'padre', '<span class="iss-node-tag is-parent">Padre</span>')}
        <ul class="iss-tree-children">${familia.children.map((hija) => hijaHtml(id, familia, hija, mia)).join('')}</ul>
      </div>`;
