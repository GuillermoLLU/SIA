import { RECHAZOS } from './constantes.js';

export const seDescarto = ({ resultado }) => RECHAZOS.includes(resultado);

export const respuestaDe = ({ pregunta, resultado }) => resultado.slice(`"${pregunta}"="`.length, -1);
