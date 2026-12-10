import { breve } from '../compartido/breve.js';
import { MAX_RESULTADOS, MIN_CIFRAS } from './constantes.js';

export const sinCeros = (cifras) => cifras.replace(/^0+/, '');

export const rango = (id, cifras) => {
  const suyas = id.replaceAll(/\D/g, '');
  if (sinCeros(suyas) === sinCeros(cifras)) return 0;
  if (suyas.endsWith(cifras)) return 1;
  return suyas.includes(cifras) ? 2 : -1;
};

export const buscarIssues = (issues, cogidas, texto) => {
  const cifras = texto.replaceAll(/\D/g, '');
  if (cifras.length < MIN_CIFRAS) return [];
  const quienLaTiene = new Map(cogidas.map((cogida) => [cogida.issue_id, cogida.user_name]));
  return issues
    .map((issue) => ({ issue, puesto: rango(issue.id, cifras) }))
    .filter(({ puesto }) => puesto >= 0)
    .sort((a, b) => a.puesto - b.puesto || b.issue.modified.localeCompare(a.issue.modified))
    .slice(0, MAX_RESULTADOS)
    .map(({ issue }) => ({ ...breve(issue), holder: quienLaTiene.get(issue.id) || null }));
};
