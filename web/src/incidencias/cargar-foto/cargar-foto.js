import './cargar-foto.css';
import { alCambiar, alClicar, alElegir, alVolver } from './ayudantes-cargar.js';
import { botonHtml, fechaHtml } from './ayudantes-vista.js';

export const crearCarga = (raiz, { api, avisar, avisarDelFallo, alEmpezar, alCargar }) => {
  const c = { api, avisar, avisarDelFallo, alEmpezar, alCargar, cargando: false, eligiendo: false };
  raiz.addEventListener('click', (evento) => alClicar(c, evento));
  raiz.addEventListener('change', (evento) => alElegir(c, evento));
  raiz.addEventListener('change', (evento) => alCambiar(c, evento));
  window.addEventListener('focus', () => alVolver(c));
  return {
    botonHtml: (remedy) => botonHtml(c.cargando, remedy),
    fechaHtml: (foto, remedy) => fechaHtml(foto, c.cargando, remedy),
    eligiendo: () => c.eligiendo,
  };
};
