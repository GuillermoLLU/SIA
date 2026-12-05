import { BUSCAR, TELEFONO } from './constantes-iconos.js';
import { MIN_CIFRAS_PARA_BUSCAR } from './constantes.js';

export const TARJETA_HTML = `<section class="iss-card inc-card" aria-label="Llamada de un centro" data-marca="llamada-de-un-centro">
    <div class="iss-card-h"><h3><i class="inc-ic">${TELEFONO}</i>Llamada de un centro</h3></div>
    <p class="inc-help">Busca su incidencia para ver el detalle y dejar nota de la llamada.</p>
    <div class="inc-search">
      <i class="inc-ic">${BUSCAR}</i>
      <input data-incoming-q type="search" inputmode="numeric" autocomplete="off" spellcheck="false" placeholder="Número de incidencia (INC…)" aria-label="Número de la incidencia" aria-controls="inc-hits" />
      <div class="inc-hits" id="inc-hits" data-incoming-hits role="listbox" hidden></div>
    </div>
  </section>`;

export const POCAS_CIFRAS_HTML = `<p class="inc-none" data-marca="pocas-cifras">Escribe al menos ${MIN_CIFRAS_PARA_BUSCAR} cifras del número.</p>`;
