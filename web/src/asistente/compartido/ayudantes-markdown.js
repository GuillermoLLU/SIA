import { esc } from '../../ui/html.js';
import { ENLACE_SEGURO } from './constantes.js';

export const enlace = (destino, titulo, texto) => {
  const url = destino.replaceAll('&amp;', '&');
  if (!ENLACE_SEGURO.test(url)) return texto;
  return `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer"${titulo ? ` title="${titulo}"` : ''}>${texto}</a>`;
};

export const soloSuTexto = (_destino, _titulo, texto) => texto;
