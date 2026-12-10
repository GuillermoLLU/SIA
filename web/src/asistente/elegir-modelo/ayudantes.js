import { menuDelEsfuerzoHtml, menuDelModeloHtml } from './ayudantes-vista.js';
import { FICHAS, SIN_ELEGIR } from './constantes.js';

export const piezas = ({ casa, pie, mandar }) => {
  const menu = document.createElement('div');
  menu.className = 'cv-menu';
  menu.hidden = true;
  casa.append(menu);
  pie.innerHTML = FICHAS;
  const [modelo, esfuerzo] = pie.children;
  return { casa, mandar, menu, modelo, esfuerzo, menus: new Map([[modelo, menuDelModeloHtml], [esfuerzo, menuDelEsfuerzoHtml]]), meta: SIN_ELEGIR, abierta: null };
};
