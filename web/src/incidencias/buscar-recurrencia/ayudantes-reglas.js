import { faltaEstablecerEnRemedy } from '../compartido/ayudantes-remedy.js';

export const avisoDeVinculo = ({ parent, holder, remedy }) => `Vinculada a ${parent} y en la mesa de ${holder}. ${faltaEstablecerEnRemedy(remedy)}`;

export const avisoDeGrupo = ({ parent, holder, remedy }) => `Grupo creado con ${parent} de padre, en la mesa de ${holder}. ${faltaEstablecerEnRemedy(remedy)}`;

export const hijasEnTexto = (cuantas) => (cuantas === 1 ? '1 hija' : `${cuantas} hijas`);

export const estadoDelPaso = (n, actual, visto, guardado) => {
  if (n === actual) return 'actual';
  if (guardado) return 'hecho';
  return n <= visto ? 'abierto' : 'cerrado';
};
