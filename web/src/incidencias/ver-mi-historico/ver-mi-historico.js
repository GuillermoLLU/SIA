import '../compartido/tarjeta.css';
import '../compartido/pie-de-tarjeta.css';
import './ver-mi-historico.css';
import { medido } from './ayudantes-reglas.js';
import { semanasHtml } from './ayudantes-vista.js';
import { MEDIDO, RESUELTAS, SIN_MEDIR } from './constantes.js';

export const historicoHtml = (semanas) => `<section class="iss-card iss-hist" data-marca="mi-historico">
          <div class="iss-card-h"><h3>Histórico semanal</h3><span class="iss-legend"><i></i>SGA <i class="sisu"></i>SISU</span></div>
          ${semanasHtml(semanas)}
          <p class="iss-foot">${medido(semanas) ? MEDIDO : SIN_MEDIR} ${RESUELTAS}</p>
        </section>`;
