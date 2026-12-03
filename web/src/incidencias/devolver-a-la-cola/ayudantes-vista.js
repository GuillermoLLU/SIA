import { esc } from '../../ui/html.js';

export const dialogoHtml = (id, texto) => `<div class="iss-dlg-issue"><span class="iss-dlg-code">${esc(id)}</span><span class="iss-dlg-text">${esc(texto)}</span></div>
  <p class="iss-dlg-p">Volverá a la cola y podrá cogerla cualquier compañero.</p>`;
