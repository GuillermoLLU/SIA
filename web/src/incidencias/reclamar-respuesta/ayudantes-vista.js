import { esc } from '../../ui/html.js';
import { MENSAJE_DE_SERIE } from './constantes.js';

export const formularioHtml = (id) => `<form class="iss-act-form" data-act-form="chase" novalidate>
    <header><h3>Reclamar respuesta</h3><span>${esc(id)}</span></header>
    <label class="iss-field" for="iss-f-message"><span>Qué le reclamas</span><textarea id="iss-f-message" name="message" rows="5" data-marca="lo-que-se-reclama">${esc(MENSAJE_DE_SERIE)}</textarea></label>
    <p class="iss-act-note">Queda como nota en Seguimiento y en Remedy; con el Sandbox, también como comentario en su Jira.</p>
    <p class="iss-act-err" data-marca="error-de-la-reclamacion" hidden></p>
    <footer><button type="button" class="lab-btn" data-act-cancel>Cancelar</button><button type="submit" class="lab-btn primary" data-marca="reclamar">Reclamar</button></footer>
  </form>`;
