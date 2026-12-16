import { PASOS, PASOS_AL_ANADIR } from './constantes.js';

export const avisoDeVinculo = ({ parent, holder }) => `Vinculada a ${parent} y en la mesa de ${holder}. El estado en Remedy y la unión al escalado quedan pendientes.`;

export const avisoDeGrupo = ({ parent, holder }) => `Grupo creado con ${parent} de padre, en la mesa de ${holder}. En Remedy queda pendiente.`;

export const avisoDeAnadir = ({ added, holder }) => `${added.length === 1 ? 'Añadida 1 incidencia' : `Añadidas ${added.length} incidencias`} al grupo, en la mesa de ${holder}. En Remedy queda pendiente.`;

export const pasosDe = (grupo) => (grupo ? PASOS_AL_ANADIR : PASOS);

export const primerPaso = (grupo) => (grupo ? 2 : 1);

export const hijasEnTexto = (cuantas) => (cuantas === 1 ? '1 hija' : `${cuantas} hijas`);

export const estadoDelPaso = (n, actual, visto, guardado) => {
  if (n === actual) return 'actual';
  if (guardado && n < actual) return 'hecho';
  return n <= visto ? 'abierto' : 'cerrado';
};
