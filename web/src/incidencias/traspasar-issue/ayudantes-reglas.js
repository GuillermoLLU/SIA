import { EQUIPOS } from './constantes.js';

export const origenDe = (issue) => (issue.sisu ? 'SISU' : 'SGA');

export const conoceElOrigen = (grupos, issue) => !Array.isArray(grupos) || grupos.some((grupo) => grupo.trim().toUpperCase() === origenDe(issue));

export const equipoDe = (id) => EQUIPOS.find((equipo) => equipo.id === id);

const destinoQueFalta = (campos) => {
  if (campos.mode === 'team') return equipoDe(campos.team) ? undefined : 'Equipo';
  return /\S/.test(campos.to) ? undefined : 'Compañero';
};

export const faltaParaTraspasar = (campos) => destinoQueFalta(campos) ?? (/\S/.test(campos.comment) ? undefined : 'Motivo');

export const notaDeTraspaso = (equipo, motivo) => `Traspasada a ${equipo.name}: ${motivo.trim()}`;

export const avisoAlCompanero = (nombre) => `Traspasada a ${nombre}.`;

export const avisoAlEquipo = (equipo) => `Traspaso a ${equipo.name} anotado en Seguimiento. Aún no llega a Remedy: irá por SIGLO cuando lo conectemos.`;
