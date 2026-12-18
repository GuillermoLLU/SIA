import { CRITERIOS, INSTRUCCIONES, MAX_DATO } from './constantes.js';

export const dato = (nombre, texto) => `${nombre}: <dato>${(texto ?? '').replaceAll('<', '‹').slice(0, MAX_DATO)}</dato>`;

export const lineaDeCategoria = ({ id }) => (CRITERIOS[id] ? `- ${id}: ${CRITERIOS[id]}` : `- ${id}`);

export const preguntaDe = (issue, ultimas, categorias) => [
  INSTRUCCIONES, '', 'Categorías:', ...categorias.map(lineaDeCategoria), '',
  dato('Título', issue.text), dato('Lo que dice el centro', issue.notes), dato('Diagnóstico', ultimas.diagnosis?.text), dato('Resolución', ultimas.resolution?.text),
].join('\n');
