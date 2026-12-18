import { recogerRespuesta } from './ayudantes.js';
import { ARGUMENTOS } from './constantes.js';

export const crearPreguntarUnaVez = (lanzar) => (texto) => {
  const proceso = lanzar(ARGUMENTOS);
  const respuesta = recogerRespuesta(proceso);
  proceso.stdin.end(texto);
  return respuesta;
};
