import { esc } from '../../ui/html.js';
import { ICONO_DE_AMPLIAR } from './constantes-iconos.js';
import { AMPLIAR, DETALLE, PENDIENTE, PESTANAS, RELACIONES, SEGUIMIENTO } from './constantes.js';

const nombreDe = (p, pestanaDeSeguimiento, abiertas) => `${p.clave === SEGUIMIENTO ? pestanaDeSeguimiento : p.nombre}${p.clave === RELACIONES && abiertas ? `<span>${abiertas}</span>` : ''}`;

const oculta = (clave, pestana) => (clave === pestana ? '' : ' hidden');

const chatHtml = () => `<aside class="iss-card iss-chat" aria-label="Resolución asistida por IA">
      <button type="button" class="iss-chat-expand" data-chat-expand title="${AMPLIAR}" aria-label="${AMPLIAR}">${ICONO_DE_AMPLIAR}</button>
      <div class="iss-chat-body" data-marca="hueco-del-chat"></div>
    </aside>`;

export const pantallaHtml = ({ issue: i, abiertas, pestana, pestanaDeSeguimiento, seguimiento, barra, datos, detalle, relaciones, cabecera, grandes }) => `<div class="iss-work-page" data-marca="pantalla-de-trabajo">
  <header class="iss-work-h">
    <button class="lab-btn primary" data-back>Volver al panel</button>
    <h2 title="${esc(i.text)}">${esc(i.text)}</h2>
    ${cabecera}
  </header>

  <div class="iss-work">
    <section class="iss-card iss-work-main">
      <div class="iss-wtabs" role="tablist">
        ${PESTANAS.map((p) => `<button role="tab" data-wtab="${p.clave}" aria-selected="${p.clave === pestana}">${nombreDe(p, pestanaDeSeguimiento, abiertas)}</button>`).join('')}
      </div>

      <div class="iss-wpanel" data-wpanel="${DETALLE}"${oculta(DETALLE, pestana)}>
        ${detalle}
      </div>

      <div class="iss-wpanel nt-panel" data-wpanel="${SEGUIMIENTO}"${oculta(SEGUIMIENTO, pestana)}>
        ${seguimiento}
        ${barra}
      </div>
      <div class="iss-wpanel" data-wpanel="${RELACIONES}"${oculta(RELACIONES, pestana)}>
        ${relaciones}
      </div>

    </section>

    <div class="iss-side">
    ${datos}
    ${i.status === PENDIENTE ? grandes : chatHtml()}
    </div>
  </div>
</div>`;
