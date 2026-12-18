import { lanzadorFalso } from '../../compartido/pruebas/ayudantes.js';
import { crearPreguntarUnaVez } from '../preguntar-una-vez.js';

export const preguntando = (texto = 'una pregunta') => {
  const copilot = lanzadorFalso();
  const respuesta = crearPreguntarUnaVez(copilot.lanzar)(texto);
  return { respuesta, proceso: copilot.procesos[0] };
};
