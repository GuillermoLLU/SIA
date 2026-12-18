import { ANADIR_ANTECEDENTES } from './constantes.js';

// Los antecedentes no se guardan: quedan como nota en Seguimiento, así que la rama solo lleva la caja + para anotarlos.
export const antecedentesHtml = () => `<div class="iss-tree-backgrounds" data-marca="antecedentes">
        <span class="iss-low">Antecedentes</span>
        ${ANADIR_ANTECEDENTES}
      </div>`;
