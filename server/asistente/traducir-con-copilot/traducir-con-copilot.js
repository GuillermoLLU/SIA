import { MODO_PROGRAMABLE } from '../compartido/constantes.js';
import { traducirCon } from './ayudantes-traducir.js';

export const crearTraducirConCopilot = (lanzar) => (texto) => traducirCon(lanzar(MODO_PROGRAMABLE), texto);
