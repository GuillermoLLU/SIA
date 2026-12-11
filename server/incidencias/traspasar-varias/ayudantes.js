import { isUuid } from '../../shared/ids.js';
import { conTexto } from '../compartido/con-texto.js';
import { ID_DE_ISSUE } from '../compartido/constantes.js';
import { DEMASIADAS, ISSUE_RARA, MAX_ISSUES, MAX_MOTIVO, MOTIVO_LARGO, SIN_COMPANERO, SIN_ISSUES, SIN_MOTIVO } from './constantes.js';

const problemaDeLasIssues = (ids) => {
  if (!Array.isArray(ids) || !ids.length) return SIN_ISSUES;
  if (ids.length > MAX_ISSUES) return DEMASIADAS;
  return ids.every((id) => typeof id === 'string' && ID_DE_ISSUE.test(id)) ? null : ISSUE_RARA;
};

const problemaDelResto = ({ to, comment }) => {
  if (!isUuid(to)) return SIN_COMPANERO;
  if (!conTexto(comment)) return SIN_MOTIVO;
  return [...comment.trim()].length > MAX_MOTIVO ? MOTIVO_LARGO : null;
};

export const problemaDelTraspaso = (cuerpo) => problemaDeLasIssues(cuerpo.ids) ?? problemaDelResto(cuerpo);

export const sinRepetir = (ids) => [...new Set(ids)];
