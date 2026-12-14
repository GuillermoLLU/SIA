import { esc } from '../../ui/html.js';
import { hijaHtml } from './ayudantes-hija.js';
import { nodoHtml } from './ayudantes-nodo.js';

export const arbolHtml = (id, familia, mia) => `<div class="iss-tree" data-marca="arbol">
        ${nodoHtml(familia.parent, id, 'padre', '<span class="iss-node-tag is-parent">Padre</span>')}
        <ul class="iss-tree-children">${familia.children.map((hija) => hijaHtml(id, familia, hija, mia)).join('')}</ul>
      </div>`;

export const formularioHtml = (id) => `<form class="iss-relate" data-relacionar data-issue="${esc(id)}" novalidate>
        <input name="with" autocomplete="off" spellcheck="false" placeholder="INC…" aria-label="Código de la incidencia que relacionar" data-marca="codigo-a-relacionar">
        <button type="submit" class="lab-btn primary" data-marca="relacionar">Relacionar</button>
        <p class="iss-relate-err" data-marca="error-de-relacionar" hidden></p>
      </form>`;
