import { esc } from '../../ui/html.js';

export const tipoHtml = (cierre) => (cierre ? `<dt>Tipo de incidencia</dt><dd data-marca="tipo-de-incidencia">${esc(cierre.category)}</dd>` : '');
