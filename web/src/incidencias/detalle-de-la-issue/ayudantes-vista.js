import { esc } from '../../ui/html.js';
import { cuando } from '../compartido/ayudantes-fechas.js';
import { nombreDelEstado } from './ayudantes-reglas.js';

export const pasoHtml = ([fecha, de, a]) => `<li><time>${cuando(fecha)}</time>${de && de !== a ? `${esc(nombreDelEstado(de))} → ` : ''}${esc(nombreDelEstado(a))}</li>`;
