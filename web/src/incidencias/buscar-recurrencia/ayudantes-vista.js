import { listaHtml } from './ayudantes-lista.js';
import { CANCELAR, CREAR_GRUPO, NINGUN_ANTECEDENTE, NINGUNA, NO_HAY_RECURRENCIA, SIN_ANTECEDENTES, SIN_PADRES, SIN_SUELTAS, TERMINAR, VINCULAR } from './constantes.js';

const cuerpoHtml = (paso, contenido) => `<section class="iss-rec-body" data-cuerpo="${paso}"${paso === 1 ? '' : ' hidden'}>${contenido}</section>`;

export const cuerposHtml = ({ parents, loose, history }) => [
  cuerpoHtml(1, `<p class="iss-rec-help">Si la incidencia es del mismo problema que un grupo abierto, vincúlala: será su hija, pasará a quien tiene la padre y heredará sus antecedentes.</p>${listaHtml(parents, 'radio', 'parent', SIN_PADRES)}`),
  cuerpoHtml(2, `<p class="iss-rec-help">Marca las incidencias sin relación del mismo módulo que tienen el mismo problema para crear un grupo nuevo: la padre será la de mayor criticidad y más antigua, y todas pasarán a ti.</p>${listaHtml(loose, 'checkbox', 'child', SIN_SUELTAS)}${loose.length ? '<label class="iss-field" for="iss-f-problem"><span>Problema que comparten</span><textarea id="iss-f-problem" name="problem" rows="3" data-marca="problema-del-grupo"></textarea></label>' : ''}`),
  cuerpoHtml(3, `<p class="iss-rec-help">Incidencias cerradas del mismo módulo que ya se trataron. Marca las que sirvan de antecedente.</p>${listaHtml(history, 'checkbox', 'antecedent', SIN_ANTECEDENTES)}`),
].join('');

export const pieHtml = (paso, { parents, loose, history }) => [
  `${CANCELAR}${NINGUNA}${parents.length ? VINCULAR : ''}`,
  `${CANCELAR}${NO_HAY_RECURRENCIA}${loose.length ? CREAR_GRUPO : ''}`,
  `${CANCELAR}${NINGUN_ANTECEDENTE}${history.length ? TERMINAR : ''}`,
][paso - 1];
