import { esc } from '../../ui/html.js';
import { extensionDe, sinTurno } from './ayudantes-reglas.js';

const miniatura = ({ nombre, url, esImagen }) => (esImagen ? `<img src="${esc(url)}" alt="">` : `<i class="cp-file-ico">${esc(extensionDe(nombre))}</i>`);

export const fichaHtml = (adjunto, indice) => `<span class="cp-file" data-marca="adjunto-en-la-caja" title="${esc(adjunto.nombre)}">${miniatura(adjunto)}<span class="cp-file-name">${esc(sinTurno(adjunto.nombre))}</span><button type="button" data-quita="${indice}" aria-label="Quitar">×</button></span>`;
