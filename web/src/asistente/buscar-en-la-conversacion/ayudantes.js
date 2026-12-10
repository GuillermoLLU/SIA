import { MARCADO } from './constantes.js';

export const piezas = ({ casa, ...dependencias }) => {
  const barra = document.createElement('div');
  barra.className = 'cv-find';
  barra.hidden = true;
  barra.innerHTML = MARCADO;
  casa.append(barra);
  return { ...dependencias, casa, barra, campo: barra.querySelector('input'), cuenta: barra.querySelector('.cv-find-n'), rangos: [], indice: -1 };
};
