import { esc } from '../../ui/html.js';
import { pasosHtml } from './ayudantes-pasos.js';
import { CANCELAR, PASOS, PENDIENTE } from './constantes.js';

export const marcoHtml = (id, logo) => `<form class="iss-act-form iss-rec" data-recurrencia data-paso="1" data-issue="${esc(id)}" novalidate>
      <header><h3 data-marca="titulo-del-paso">${PASOS[0].title}</h3><span>${esc(id)}</span><div class="iss-rec-actions" data-marca="botones-del-paso">${CANCELAR}</div></header>
      ${pasosHtml(1, 1, false)}
      <div class="iss-rec-stage">
        <div class="iss-rec-bodies" data-marca="cuerpo-de-la-recurrencia"><div class="iss-rec-wait" data-marca="buscando">${logo}</div></div>
        <div class="iss-rec-busy" data-marca="cargando">${logo}</div>
      </div>
      <p class="iss-act-note">${PENDIENTE}</p>
      <p class="iss-act-err" data-marca="error-de-la-recurrencia" hidden></p>
    </form>`;
