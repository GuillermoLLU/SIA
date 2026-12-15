import { listaHtml } from './ayudantes-lista.js';
import { marcoHtml } from './ayudantes-marco.js';
import { CANCELAR, SIN_ANTECEDENTES, SIN_PADRES, SIN_SUELTAS } from './constantes.js';

export const buscandoHtml = (id) => marcoHtml(id, 1, '<p class="iss-rec-wait" data-marca="buscando">Buscando en la foto…</p>', CANCELAR);

export const paso1Html = (id, padres) => marcoHtml(id, 1, `<h4 class="iss-rec-title">Grupos existentes del mismo módulo</h4>
      <p class="iss-rec-help">Si la incidencia es del mismo problema que un grupo, vincúlala: será su hija, pasará a quien tiene la padre y heredará sus antecedentes.</p>
      ${listaHtml(padres, 'radio', 'parent', SIN_PADRES)}`, `${CANCELAR}<button type="button" class="lab-btn" data-rec-ninguna data-marca="ninguna">Ninguna</button>${padres.length ? '<button type="submit" class="lab-btn primary" data-marca="vincular">Vincular</button>' : ''}`);

export const paso2Html = (id, sueltas) => marcoHtml(id, 2, `<h4 class="iss-rec-title">Incidencias sin relación del mismo módulo</h4>
      <p class="iss-rec-help">Marca las del mismo problema para crear un grupo nuevo: la padre será la de mayor criticidad y más antigua, y todas pasarán a quien la tenga.</p>
      ${listaHtml(sueltas, 'checkbox', 'child', SIN_SUELTAS)}
      ${sueltas.length ? '<label class="iss-field" for="iss-f-problem"><span>Problema que comparten</span><textarea id="iss-f-problem" name="problem" rows="3" data-marca="problema-del-grupo"></textarea></label>' : ''}`, `${CANCELAR}<button type="button" class="lab-btn" data-rec-sin data-marca="sin-recurrencia">No hay recurrencia</button>${sueltas.length ? '<button type="submit" class="lab-btn primary" data-marca="crear-grupo">Crear grupo</button>' : ''}`);

export const paso3Html = (id, antecedentes) => marcoHtml(id, 3, `<h4 class="iss-rec-title">Antecedentes</h4>
      <p class="iss-rec-help">Grupos cerrados del mismo centro y módulo que ya se trataron. Marca los que sirvan de antecedente.</p>
      ${listaHtml(antecedentes, 'checkbox', 'antecedent', SIN_ANTECEDENTES)}`, `${CANCELAR}<button type="submit" class="lab-btn primary" data-marca="terminar">Terminar</button>`);
