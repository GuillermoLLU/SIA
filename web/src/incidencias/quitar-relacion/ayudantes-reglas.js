import { faltaQuitarEnRemedy } from '../compartido/ayudantes-remedy.js';
import { AVISO } from './constantes.js';

export const preguntaDe = (hija) => `¿Quitar la relación con ${hija}?`;

export const avisoDe = (respuesta) => `${AVISO} ${faltaQuitarEnRemedy(respuesta.remedy)}`;
