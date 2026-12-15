import { esc } from '../../ui/html.js';
import { cuando } from '../compartido/ayudantes-fechas.js';
import { nombreDelEstado } from './ayudantes-reglas.js';
import { CAMBIAR_EN_REMEDY } from './constantes.js';

export const tipoHtml = (cierre) => (cierre ? `<dt>Tipo de incidencia</dt><dd data-marca="tipo-de-incidencia">${esc(cierre.category)}<small class="iss-low iss-remedy" data-marca="cambiar-en-remedy">${CAMBIAR_EN_REMEDY}</small></dd>` : '');

export const pasoHtml = ([fecha, de, a]) => `<li><time>${cuando(fecha)}</time>${de && de !== a ? `${esc(nombreDelEstado(de))} → ` : ''}${esc(nombreDelEstado(a))}</li>`;
