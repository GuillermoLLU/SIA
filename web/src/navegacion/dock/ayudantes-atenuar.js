import { ATENUADO_MS } from './constantes.js';

export const atenuarAlDesplazar = (dock) => {
  const espera = { id: null };
  const recuperar = () => {
    dock.classList.remove('dim');
    clearTimeout(espera.id);
    espera.id = null;
  };
  document.addEventListener('scroll', (e) => {
    if (dock.matches(':hover') || dock.contains(e.target)) return;
    dock.classList.add('dim');
    clearTimeout(espera.id);
    espera.id = setTimeout(recuperar, ATENUADO_MS);
  }, true);
  dock.addEventListener('mouseenter', recuperar);
};
