import { esc } from '../../ui/html.js';
import { aQuienSeReclama } from './ayudantes-reglas.js';
import { FALTA_LO_QUE_SE_RECLAMA } from './constantes.js';

export const ventanaHtml = (issue) => `<div class="iss-modal" data-marca="ventana-de-reclamar-en-la-llamada">
  <form class="iss-act-form" data-marca="formulario-de-reclamar-en-la-llamada" novalidate>
    <header><h3>Reclamar ${esc(aQuienSeReclama(issue))}</h3><span>${esc(issue.id)}</span></header>
    <p class="rl-donde">Actualizará el Jira${issue.vendorTicket ? ` <span class="iss-code">${esc(issue.vendorTicket)}</span>` : ''} y dejará una nota en el histórico de Remedy.</p>
    <label class="iss-field" for="rl-f-comment"><span>Qué le reclamas</span><textarea id="rl-f-comment" name="comment" rows="5" placeholder="Qué pide el centro y qué necesitáis del tercero" data-marca="lo-que-se-reclama-en-la-llamada"></textarea></label>
    <footer><span class="rl-falta" data-marca="falta-para-reclamar">${FALTA_LO_QUE_SE_RECLAMA}</span><button type="button" class="lab-btn" data-marca="cancelar-la-reclamacion">Cancelar</button><button type="submit" class="lab-btn primary" data-marca="enviar-la-reclamacion" disabled>Enviar reclamación</button></footer>
  </form>
</div>`;
