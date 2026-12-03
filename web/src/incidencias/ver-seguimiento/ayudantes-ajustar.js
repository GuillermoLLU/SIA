import { PLEGABLE } from './constantes.js';

const ajustar = (caja) => {
  const primera = caja.querySelector('.nt-first');
  if (!primera.clientWidth) return;
  const entera = primera.scrollWidth <= primera.clientWidth;
  caja.classList.toggle('nt-whole', entera);
  for (const [nombre, valor] of Object.entries(PLEGABLE)) {
    if (entera) caja.removeAttribute(nombre);
    else caja.setAttribute(nombre, valor);
  }
};

export const ajustarNotas = (ambito) => ambito.querySelectorAll('.nt-short').forEach(ajustar);
