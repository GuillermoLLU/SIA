import { COLORES_DE_UN_TEMA } from './constantes.js';

export const leerColores = (texto) => {
  try {
    return JSON.parse(texto);
  } catch {
    return null;
  }
};

export const coloresCompletos = (colores) => colores !== null && COLORES_DE_UN_TEMA.every((k) => typeof colores[k] === 'string');
