import { hijaHtml } from './ayudantes-hija.js';
import { nodoHtml } from './ayudantes-nodo.js';
import { MARCA_DE_PADRE, MAS_HIJAS } from './constantes.js';

export const troncoHtml = (id, familia, mia) => `<div class="iss-tree">
        ${nodoHtml(familia.parent, id, 'padre', MARCA_DE_PADRE, '')}
        <ul class="iss-tree-children">${familia.children.map((hija) => hijaHtml(id, familia, hija, mia)).join('')}${mia ? MAS_HIJAS : ''}</ul>
      </div>`;
