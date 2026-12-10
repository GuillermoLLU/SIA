import { TEMAS } from './constantes.js';

export const temaDe = (id) => TEMAS.find((t) => t.id === id) || TEMAS[0];

export const elOtroTema = (id) => TEMAS.find((t) => !t.dark === !!temaDe(id).dark);
