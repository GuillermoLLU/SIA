import { esc } from '../../ui/html.js';
import { BACK_ARROW } from '../../ui/wizard.js';

export const porFueraHtml = (id) => `<header class="iss-esc-detail-h">
      <button type="button" class="lab-btn iss-esc-detail-back" data-marca="volver-del-escalado-por-fuera">${BACK_ARROW}Volver</button>
      <h3 data-marca="titulo-del-escalado-por-fuera">Escalado por fuera</h3>
      <b class="iss-mono">${esc(id)}</b>
    </header>
    <p class="iss-esc-fuera-p">Si ya lo has escalado por otro canal (correo, teléfono u otra herramienta), déjalo registrado: irá como nota a Remedy.</p>
    <label class="iss-field" for="esc-f-fuera-plataforma"><span>Plataforma usada para escalar</span><input id="esc-f-fuera-plataforma" type="text" autocomplete="off" placeholder="Correo, teléfono, Teams, IOP…" data-marca="plataforma-del-escalado-por-fuera" /></label>
    <label class="iss-field" for="esc-f-fuera-enlace"><span>Enlace o ticket del escalado</span><input id="esc-f-fuera-enlace" type="text" autocomplete="off" spellcheck="false" placeholder="https://… o la clave, como TEC-1234" data-marca="enlace-del-escalado-por-fuera" /></label>
    <label class="iss-field iss-esc-fuera-nota" for="esc-f-fuera-nota"><span>Nota <small>(opcional)</small></span><textarea id="esc-f-fuera-nota" rows="6" placeholder="A quién se escaló, por dónde y qué se envió" data-marca="nota-del-escalado-por-fuera"></textarea></label>
    <p class="iss-act-err" data-marca="error-del-escalado-por-fuera" hidden></p>
    <footer class="iss-esc-fuera-pie"><button type="button" class="lab-btn primary rv-next" data-marca="registrar-el-escalado-por-fuera">Registrar en Remedy</button></footer>`;
