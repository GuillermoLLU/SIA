import { SIN_BASE, SIN_PROYECTOS } from './constantes.js';
import { texto } from './respuestas.js';

export const conAcceso = ({ base, proyectos }, hacer) => async (argumentos) => {
  if (!base) return texto(SIN_BASE);
  if (!proyectos.length) return texto(SIN_PROYECTOS);
  return hacer(argumentos);
};
