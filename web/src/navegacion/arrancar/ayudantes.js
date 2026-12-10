import { BORDE_PX, PASOS_DE_LA_PORTADA, SIN_PORTADA } from './constantes.js';

export const quiereElDock = (y, alto) => y <= alto && y > alto - BORDE_PX;

export const pasosDe = (primero) => (primero === 'hero' ? PASOS_DE_LA_PORTADA : SIN_PORTADA);
