import { IMAGEN } from './constantes.js';

export const esImagen = (nombre) => IMAGEN.test(nombre);

export const sinCabecera = (dataUrl) => dataUrl.slice(dataUrl.indexOf(',') + 1);
