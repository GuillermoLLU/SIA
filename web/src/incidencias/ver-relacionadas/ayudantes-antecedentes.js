import { nodoHtml, quitarAntecedenteHtml } from './ayudantes-nodo.js';
import { ANADIR_ANTECEDENTES, MARCA_DE_ANTECEDENTE } from './constantes.js';

export const antecedentesHtml = (id, antecedentes, mia) => `<div class="iss-tree-backgrounds" data-marca="antecedentes">
        <span class="iss-low">Antecedentes</span>
        ${antecedentes.map((antecedente) => nodoHtml(antecedente, id, 'antecedente', MARCA_DE_ANTECEDENTE, mia ? quitarAntecedenteHtml(id, antecedente) : '')).join('')}
        ${mia ? ANADIR_ANTECEDENTES : ''}
      </div>`;
