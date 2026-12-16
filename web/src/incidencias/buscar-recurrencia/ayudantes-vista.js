import { listaHtml } from './ayudantes-lista.js';
import { esc } from '../../ui/html.js';
import { CANCELAR, NINGUNA, SEGUIR_SIN_ANADIR, SIN_ANTECEDENTES, SIN_PADRES, SIN_SUELTAS } from './constantes.js';

const cuerpoHtml = (paso, contenido) => `<section class="iss-rec-body" data-cuerpo="${paso}"${paso === 1 ? '' : ' hidden'}>${contenido}</section>`;

const grupoNuevoHtml = (loose) => `<p class="iss-rec-help">Marca las incidencias sin relación del mismo módulo que tienen el mismo problema para crear un grupo nuevo: la padre será la de mayor criticidad y más antigua, y todas pasarán a ti.</p>${listaHtml(loose, 'checkbox', 'child', SIN_SUELTAS)}${loose.length ? '<label class="iss-field" for="iss-f-problem"><span>Problema que comparten</span><textarea id="iss-f-problem" name="problem" rows="3" data-marca="problema-del-grupo"></textarea></label>' : ''}`;

const anadirHtml = (grupo, loose) => `<p class="iss-rec-help">Marca las incidencias sin relación del mismo módulo que tienen el mismo problema para añadirlas al grupo de ${esc(grupo.id)}: serán sus hijas, pasarán a quien tiene la padre y heredarán sus antecedentes.</p>${listaHtml(loose, 'checkbox', 'child', SIN_SUELTAS)}`;

export const cuerposHtml = ({ parents, loose, history, group }) => [
  cuerpoHtml(1, `<p class="iss-rec-help">Si la incidencia es del mismo problema que un grupo abierto, vincúlala: será su hija, pasará a quien tiene la padre y heredará sus antecedentes.</p>${listaHtml(parents, 'radio', 'parent', SIN_PADRES)}`),
  cuerpoHtml(2, group ? anadirHtml(group, loose) : grupoNuevoHtml(loose)),
  cuerpoHtml(3, `<p class="iss-rec-help">Grupos cerrados del mismo centro y módulo que ya se trataron. Marca los que sirvan de antecedente.</p>${listaHtml(history, 'checkbox', 'antecedent', SIN_ANTECEDENTES)}`),
].join('');

const pieDelGrupoNuevo = (loose) => `${CANCELAR}<button type="button" class="lab-btn" data-rec-sin data-marca="sin-recurrencia">No hay recurrencia</button>${loose.length ? '<button type="submit" class="lab-btn primary" data-marca="crear-grupo">Crear grupo</button>' : ''}`;

const pieDeAnadir = (loose) => `${CANCELAR}${SEGUIR_SIN_ANADIR}${loose.length ? '<button type="submit" class="lab-btn primary" data-marca="anadir-al-grupo">Añadir al grupo</button>' : ''}`;

export const pieHtml = (paso, { parents, loose, group }) => [
  `${CANCELAR}${NINGUNA}${parents.length ? '<button type="submit" class="lab-btn primary" data-marca="vincular">Vincular</button>' : ''}`,
  group ? pieDeAnadir(loose) : pieDelGrupoNuevo(loose),
  `${CANCELAR}<button type="submit" class="lab-btn primary" data-marca="terminar">Terminar</button>`,
][paso - 1];
