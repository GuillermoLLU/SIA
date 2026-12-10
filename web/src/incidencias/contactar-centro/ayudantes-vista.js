import { esc } from '../../ui/html.js';

export const formularioHtml = (id) => `<form class="iss-act-form" data-act-form="contact" novalidate>
    <header><h3>Contactar con el centro</h3><span>${esc(id)}</span></header>
    <label class="iss-field" for="iss-f-message"><span>Mensaje al centro</span><textarea id="iss-f-message" name="message" rows="7" data-marca="mensaje-al-centro"></textarea><small>Queda en Seguimiento como nota pública: la verá el centro.</small></label>
    <p class="iss-act-err" data-marca="error-del-contacto" hidden></p>
    <footer><button type="button" class="lab-btn" data-act-cancel>Cancelar</button><button type="submit" class="lab-btn primary" data-marca="enviar-al-centro">Enviar al centro</button></footer>
  </form>`;
