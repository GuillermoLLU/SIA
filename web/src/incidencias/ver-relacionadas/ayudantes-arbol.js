import { antecedentesHtml } from './ayudantes-antecedentes.js';
import { troncoHtml } from './ayudantes-tronco.js';

export const arbolHtml = (id, familia, mia) => `<div class="iss-graph" data-marca="arbol">
        ${troncoHtml(id, familia, mia)}
        ${mia ? antecedentesHtml() : ''}
      </div>`;
