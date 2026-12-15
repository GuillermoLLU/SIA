import { esc } from '../../ui/html.js';
import { PENDIENTE } from './constantes.js';

export const marcoHtml = (id, paso, cuerpo, pie) => `<form class="iss-act-form iss-rec" data-recurrencia data-paso="${paso}" data-issue="${esc(id)}" novalidate>
      <header><h3>Buscar recurrencia</h3><span>${esc(id)} · Paso ${paso} de 3</span></header>
      ${cuerpo}
      <p class="iss-act-note">${PENDIENTE}</p>
      <p class="iss-act-err" data-marca="error-de-la-recurrencia" hidden></p>
      <footer>${pie}</footer>
    </form>`;
