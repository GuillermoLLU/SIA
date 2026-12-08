import { esc } from '../../ui/html.js';
import { ICONO_DE_AMPLIAR } from './constantes-iconos.js';
import { AMPLIAR, CATEGORIZACION, DETALLE, PENDIENTE, PESTANAS, RELACIONADAS, SEGUIMIENTO } from './constantes.js';

const nombreDe = (p, pestanaDeSeguimiento, delMismoCentro) => `${p.clave === SEGUIMIENTO ? pestanaDeSeguimiento : p.nombre}${p.clave === RELACIONADAS && delMismoCentro.length ? `<span>${delMismoCentro.length}</span>` : ''}`;

const oculta = (clave, pestana) => (clave === pestana ? '' : ' hidden');

const chatHtml = () => `<aside class="iss-card iss-chat" aria-label="Resolución asistida por IA">
      <button type="button" class="iss-chat-expand" data-chat-expand title="${AMPLIAR}" aria-label="${AMPLIAR}">${ICONO_DE_AMPLIAR}</button>
      <div class="iss-chat-body" data-marca="hueco-del-chat"></div>
    </aside>`;

export const pantallaHtml = ({ issue: i, delMismoCentro, pestana, pestanaDeSeguimiento, seguimiento, barra, datos, detalle, categorizacion, relacionadas, cabecera, grandes }) => `<div class="iss-work-page" data-marca="pantalla-de-trabajo">
  <header class="iss-work-h">
    <button class="lab-btn primary" data-back>Volver al panel</button>
    <h2 title="${esc(i.text)}">${esc(i.text)}</h2>
    ${cabecera}
  </header>

  <div class="iss-work">
    <section class="iss-card iss-work-main">
      <div class="iss-wtabs" role="tablist">
        ${PESTANAS.map((p) => `<button role="tab" data-wtab="${p.clave}" aria-selected="${p.clave === pestana}">${nombreDe(p, pestanaDeSeguimiento, delMismoCentro)}</button>`).join('')}
      </div>

      <div class="iss-wpanel" data-wpanel="${DETALLE}"${oculta(DETALLE, pestana)}>
        ${detalle}
      </div>

      <div class="iss-wpanel nt-panel" data-wpanel="${SEGUIMIENTO}"${oculta(SEGUIMIENTO, pestana)}>
        ${seguimiento}
        ${barra}
      </div>
      <div class="iss-wpanel" data-wpanel="${CATEGORIZACION}"${oculta(CATEGORIZACION, pestana)}>
        ${categorizacion}
      </div>
      <div class="iss-wpanel" data-wpanel="${RELACIONADAS}"${oculta(RELACIONADAS, pestana)}>
        ${relacionadas}
      </div>

    </section>

    <div class="iss-side">
    ${datos}
    ${i.status === PENDIENTE ? grandes : chatHtml()}
    </div>
  </div>
</div>`;
