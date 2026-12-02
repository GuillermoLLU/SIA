import { FICHAS, SIN_ELEGIR } from './constantes.js';

export const piezas = ({ casa, pie, mandar }) => {
  const menu = document.createElement('div');
  menu.className = 'cv-menu';
  menu.hidden = true;
  casa.append(menu);
  pie.innerHTML = FICHAS;
  return { casa, mandar, menu, modelo: pie.querySelector('[data-elige="model"]'), esfuerzo: pie.querySelector('[data-elige="effort"]'), meta: SIN_ELEGIR, abierta: null };
};
