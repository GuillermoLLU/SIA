import { TITULOS } from './constantes.js';

export const tituloDe = (vista) => TITULOS[vista] || '';

export const aDondeVolver = (antes, desde, hacia) => (hacia === 'chat' && desde && desde !== 'chat' && desde !== 'lab' ? desde : antes);
