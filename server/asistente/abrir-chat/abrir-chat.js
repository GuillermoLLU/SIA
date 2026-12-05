import { mandar } from '../compartido/mandar.js';
import { preguntaDe } from './ayudantes.js';
import { DEMASIADO, MAX_PREGUNTA, SIN_EL_CHAT } from './constantes.js';

export const crearAbrirChat = ({ permiso, lanzar }) => async (conexion, { knowledge, projects, prompt }) => {
  if (!(await permiso(conexion.req, 'chat'))) return mandar(conexion.ws, { type: 'error', message: SIN_EL_CHAT });
  const pregunta = preguntaDe(prompt);
  if (pregunta.length > MAX_PREGUNTA) return mandar(conexion.ws, { type: 'error', message: DEMASIADO });
  return lanzar(conexion, { conocimiento: knowledge, proyectos: projects, issue: null, primero: pregunta ? { texto: pregunta } : null });
};
