import { CUIDADO } from './constantes-iconos.js';

export const botonHtml = ({ quedan, puedeCoger }) => `<button class="iss-take" data-take ${quedan && puedeCoger ? '' : 'disabled'}>Asignar siguiente issue</button>
          ${puedeCoger ? '' : `<p class="iss-foot iss-full" data-marca="no-puedes-coger-mas">${CUIDADO}No puedes tener más en curso</p>`}`;
