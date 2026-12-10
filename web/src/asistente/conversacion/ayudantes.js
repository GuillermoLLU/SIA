import { marcoHtml } from './ayudantes-vista.js';

export const piezas = (opciones) => {
  const raiz = document.createElement('div');
  raiz.className = 'conversation entering';
  raiz.innerHTML = marcoHtml(opciones);
  opciones.casa.append(raiz);
  return { ...opciones, raiz, cv: raiz.querySelector('.cv'), muelle: raiz.querySelector('.cv-dock'), piezas: [], locales: [], pedidos: new Map(), turno: 0, pegada: true };
};
