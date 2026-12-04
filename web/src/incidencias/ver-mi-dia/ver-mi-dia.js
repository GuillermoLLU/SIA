import './ver-mi-dia.css';
import { esc } from '../../ui/html.js';
import { relleno } from './ayudantes-reglas.js';
import { EMPIEZA_EL_OBJETIVO, OBJETIVO } from './constantes.js';

export const diaHtml = ({ hoy, cogidasEnSia, enCurso, maximo, pendientes, fecha, boton }) => `<section class="iss-card iss-today" data-marca="mi-dia">
          <div class="iss-card-h"><h3>Hoy</h3>${fecha}</div>
          <div class="iss-big"><b>${esc(hoy.resolved)}</b><span>resueltas · objetivo ${OBJETIVO.min}–${OBJETIVO.max}<br>${esc(hoy.sga)} de SGA · ${esc(hoy.sisu)} de SISU</span></div>
          <div class="iss-progress" role="img" aria-label="${esc(hoy.resolved)} de ${OBJETIVO.max}"><i style="width:${relleno(hoy.resolved)}%"></i><em style="left:${EMPIEZA_EL_OBJETIVO}%"></em></div>
          <dl><dt>Cogidas en SIA</dt><dd>${esc(cogidasEnSia)}</dd><dt>En curso</dt><dd>${enCurso} <small>/ ${esc(maximo)}</small></dd><dt>Pendientes de terceros</dt><dd>${pendientes}</dd></dl>
          ${boton}
        </section>`;
