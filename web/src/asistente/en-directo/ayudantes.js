import { EN_CALMA, MARCADO } from './constantes.js';

export const piezas = ({ casa, alPintar }) => {
  casa.insertAdjacentHTML('beforeend', MARCADO);
  return {
    alPintar,
    escribiendo: casa.querySelector('.cv-typing'),
    texto: casa.querySelector('.cv-typing .cv-text'),
    puntos: casa.querySelector('.cv-busy'),
    etiqueta: casa.querySelector('.cv-busy-label'),
    estado: EN_CALMA,
    reloj: null,
  };
};
