import { conTexto } from '../compartido/con-texto.js';
import { ETIQUETAS, MAX_NOTA, NOTA_LARGA, SIN_ETIQUETA, SIN_NOTA, SIN_VISIBILIDAD, VISIBILIDADES } from './constantes.js';

export const problemaDeLaNota = ({ body, visibility = 'internal', tag }) => {
  if (!conTexto(body)) return SIN_NOTA;
  if ([...body.trim()].length > MAX_NOTA) return NOTA_LARGA;
  if (!VISIBILIDADES.includes(visibility)) return SIN_VISIBILIDAD;
  return tag && !ETIQUETAS.includes(tag) ? SIN_ETIQUETA : null;
};

export const notaNueva = ({ body, visibility = 'internal', tag }) => ({ p_body: body.trim(), p_visibility: visibility, p_tag: tag || null });
