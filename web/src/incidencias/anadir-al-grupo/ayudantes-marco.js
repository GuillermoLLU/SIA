import { esc } from '../../ui/html.js';
import { pasosHtml } from './ayudantes-pasos.js';
import { CANCELAR, PASOS, PENDIENTE } from './constantes.js';

export const marcoHtml = (id, logo) => `<form class="iss-act-form iss-grp" data-anadir-al-grupo data-paso="2" data-issue="${esc(id)}" novalidate>
      <header><h3 data-marca="titulo-del-paso">${PASOS[1].title}</h3><span>${esc(id)}</span><div class="iss-grp-actions" data-marca="botones-del-paso">${CANCELAR}</div></header>
      ${pasosHtml(2, 2, false)}
      <div class="iss-grp-stage">
        <div class="iss-grp-bodies" data-marca="cuerpo-de-anadir"><div class="iss-grp-wait" data-marca="buscando">${logo}</div></div>
        <div class="iss-grp-busy" data-marca="cargando">${logo}</div>
      </div>
      <p class="iss-act-note">${PENDIENTE}</p>
      <p class="iss-act-err" data-marca="error-de-anadir" hidden></p>
    </form>`;
