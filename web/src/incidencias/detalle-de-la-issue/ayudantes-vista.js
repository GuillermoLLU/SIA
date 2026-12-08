import { esc } from '../../ui/html.js';
import { cuando } from '../compartido/ayudantes-fechas.js';

export const pasoHtml = ({ at, text }) => `<li><time>${cuando(at)}</time>${esc(text)}</li>`;
