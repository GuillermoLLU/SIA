import { esc } from '../../ui/html.js';
import { DE_DONDE } from './constantes.js';

export const formularioHtml = (id, { phone, from }) => `<form class="iss-act-form iss-call" data-act-form="call" novalidate>
    <header><h3>Llamada al centro</h3><span>${esc(id)}</span></header>
    <label class="iss-field" for="iss-f-phone"><span>Teléfono</span><input id="iss-f-phone" name="phone" type="tel" inputmode="tel" autocomplete="off" placeholder="+34 600 000 000" value="${esc(phone)}" />${from ? `<small>${DE_DONDE[from]}</small>` : ''}</label>
    <label class="iss-field" for="iss-f-comment"><span>Lo que se habló</span><textarea id="iss-f-comment" name="comment" rows="5"></textarea><small>Si no responden, no hace falta: pulsa «No responden» y queda el intento.</small></label>
    <p class="iss-act-err" data-marca="error-de-la-llamada" hidden></p>
    <footer><button type="submit" class="lab-btn primary" name="outcome" value="answered" data-marca="guardar-llamada">Guardar llamada</button><button type="submit" class="lab-btn" name="outcome" value="noanswer" data-marca="no-responden">No responden</button><button type="button" class="lab-btn" data-act-cancel>Cancelar</button></footer>
  </form>`;
