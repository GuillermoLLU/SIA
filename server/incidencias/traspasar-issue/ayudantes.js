import { isUuid } from '../../shared/ids.js';
import { conTexto } from '../compartido/con-texto.js';
import { MAX_MOTIVO, MOTIVO_LARGO, SIN_COMPANERO, SIN_MOTIVO } from './constantes.js';

export const problemaDelTraspaso = ({ to, comment }) => {
  if (!isUuid(to)) return SIN_COMPANERO;
  if (!conTexto(comment)) return SIN_MOTIVO;
  return [...comment.trim()].length > MAX_MOTIVO ? MOTIVO_LARGO : null;
};
