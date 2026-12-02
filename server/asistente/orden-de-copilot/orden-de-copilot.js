import { CMD, GUION_DE_WINDOWS, ORDEN } from './constantes.js';

export const crearOrdenDeCopilot = ({ encontrar, isWin, comspec = CMD }) => (argumentos) => {
  const ruta = encontrar() || ORDEN;
  return isWin && GUION_DE_WINDOWS.test(ruta) ? { cmd: comspec, args: ['/c', ruta, ...argumentos] } : { cmd: ruta, args: argumentos };
};
