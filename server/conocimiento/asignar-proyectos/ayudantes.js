import { FORMA_PROYECTO, MAX_PROYECTOS } from './constantes.js';

const proyectoValido = (id) => typeof id === 'string' && FORMA_PROYECTO.test(id);

export const proyectosValidos = (proyectos) => Array.isArray(proyectos) && proyectos.length <= MAX_PROYECTOS && proyectos.every(proyectoValido);
