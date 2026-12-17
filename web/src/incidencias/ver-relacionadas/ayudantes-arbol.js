import { antecedentesHtml } from './ayudantes-antecedentes.js';
import { conAntecedentes } from './ayudantes-reglas.js';
import { troncoHtml } from './ayudantes-tronco.js';

export const arbolHtml = (id, familia, mia) => `<div class="iss-graph" data-marca="arbol">
        ${troncoHtml(id, familia, mia)}
        ${conAntecedentes(familia, mia) ? antecedentesHtml(id, familia.backgrounds, mia) : ''}
      </div>`;
