import { AVISO, AVISO_DE_REMEDY } from './constantes.js';

export const preguntaDe = (hija) => `¿Quitar la relación con ${hija}?`;

export const avisoDe = (respuesta) => (respuesta.remedy ? AVISO_DE_REMEDY : AVISO);
