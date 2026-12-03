import './cargar-foto.css';
import { alCambiar, alClicar, alElegir, alVolver } from './ayudantes-cargar.js';
import { botonHtml, fechaHtml } from './ayudantes-vista.js';

export const crearCarga = (raiz, { api, avisar, avisarDelFallo, alEmpezar, alCargar }) => {
  const c = { api, avisar, avisarDelFallo, alEmpezar, alCargar, cargando: false, eligiendo: false };
  const parada = new AbortController();
  raiz.addEventListener('click', (evento) => alClicar(c, evento), { signal: parada.signal });
  raiz.addEventListener('change', (evento) => alElegir(c, evento), { signal: parada.signal });
  raiz.addEventListener('change', (evento) => alCambiar(c, evento), { signal: parada.signal });
  window.addEventListener('focus', () => alVolver(c), { signal: parada.signal });
  return {
    botonHtml: () => botonHtml(c.cargando),
    fechaHtml: (foto) => fechaHtml(foto, c.cargando),
    eligiendo: () => c.eligiendo,
    soltar: () => parada.abort(),
  };
};
