import { conTexto } from '../compartido/con-texto.js';
import { ID_DE_ISSUE } from '../compartido/constantes.js';
import { DEMASIADAS, ISSUE_RARA, MAX_ISSUES, MAX_NOTA, NOTA_LARGA, SIN_ISSUES, SIN_NOTA } from './constantes.js';

const problemaDeLasIssues = (ids) => {
  if (!Array.isArray(ids) || !ids.length) return SIN_ISSUES;
  if (ids.length > MAX_ISSUES) return DEMASIADAS;
  return ids.every((id) => typeof id === 'string' && ID_DE_ISSUE.test(id)) ? null : ISSUE_RARA;
};

const problemaDelTexto = (body) => {
  if (!conTexto(body)) return SIN_NOTA;
  return [...body.trim()].length > MAX_NOTA ? NOTA_LARGA : null;
};

export const problemaDeLasNotas = ({ ids, body }) => problemaDeLasIssues(ids) ?? problemaDelTexto(body);

export const sinRepetir = (ids) => [...new Set(ids)];
