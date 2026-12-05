import { portadaHtml } from './ayudantes-vista.js';

export const piezas = ({ panel, nombre, ...dependencias }) => {
  const casa = document.createElement('div');
  casa.className = 'ai-hero-host';
  casa.innerHTML = portadaHtml(nombre);
  panel.append(casa);
  const pieza = (clase) => casa.querySelector(clase);
  return { ...dependencias, casa, caja: pieza('textarea'), aviso: pieza('.ai-wait'), problema: pieza('.ai-hero-err') };
};
