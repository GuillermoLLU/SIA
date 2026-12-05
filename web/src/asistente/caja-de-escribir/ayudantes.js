import { MARCADO } from './constantes.js';

export const piezas = ({ casa, ...dependencias }) => {
  const forma = document.createElement('form');
  forma.className = 'composer';
  forma.innerHTML = MARCADO;
  casa.append(forma);
  const pieza = (clase) => forma.querySelector(clase);
  return {
    ...dependencias,
    forma,
    fichas: pieza('.cp-files'),
    caja: pieza('textarea'),
    clip: pieza('.cp-clip'),
    detener: pieza('.cp-stop'),
    enviar: pieza('.cp-send'),
    problema: pieza('.cp-problema'),
    adjuntos: [],
    apagada: false,
    ocupada: false,
    escapeEn: -Infinity,
  };
};
