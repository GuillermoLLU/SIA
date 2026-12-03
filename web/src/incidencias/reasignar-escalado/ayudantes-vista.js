import { esc } from '../../ui/html.js';
import { peoplePicker } from '../../ui/picker.js';

export const formularioHtml = (id, { personas, nadie }) => `<form class="iss-act-form" data-act-form="reassign" novalidate>
    <header><h3>Reasignar a un compañero</h3><span>${esc(id)}</span></header>
    <div class="iss-field"><span>Compañero</span>${peoplePicker({ id: 'iss-f-to', name: 'to', people: personas, empty: nadie })}</div>
    <label class="iss-field" for="iss-f-comment"><span>Motivo</span><textarea id="iss-f-comment" name="comment" rows="5" data-marca="motivo-de-reasignar"></textarea></label>
    <p class="iss-act-err" data-marca="error-de-reasignar" hidden></p>
    <footer><button type="button" class="lab-btn" data-act-cancel>Cancelar</button><button type="submit" class="lab-btn primary" data-marca="reasignar">Reasignar</button></footer>
  </form>`;
