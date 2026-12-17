import { hijaHtml } from './ayudantes-hija.js';
import { masHijasHtml } from './ayudantes-mas.js';
import { nodoHtml } from './ayudantes-nodo.js';
import { conHijas, papelDeLaRaiz } from './ayudantes-reglas.js';
import { MARCA_DE_PADRE } from './constantes.js';

export const troncoHtml = (id, familia, mia) => {
  const papel = papelDeLaRaiz(familia);
  return `<div class="iss-tree">
        ${nodoHtml(familia.parent, id, papel, papel === 'padre' ? MARCA_DE_PADRE : '', '')}
        ${conHijas(familia, mia) ? `<ul class="iss-tree-children">${familia.children.map((hija) => hijaHtml(id, familia, hija, mia)).join('')}${mia ? masHijasHtml(familia) : ''}</ul>` : ''}
      </div>`;
};
