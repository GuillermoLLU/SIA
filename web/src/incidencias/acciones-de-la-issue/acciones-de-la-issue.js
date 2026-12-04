import './acciones-de-la-issue.css';
import { alPulsarAccion } from './ayudantes-acciones.js';
import { alApretar, alPulsarFuera, alPulsarMas } from './ayudantes-menu.js';
import { cabeceraEscaladaHtml, cabeceraHtml, grandesHtml } from './ayudantes-vista.js';

export const crearAcciones = (raiz, { avisarDelFallo, alElegir }) => {
  const c = { raiz, avisarDelFallo, alElegir, dejarDeEscuchar: null, apretoDentro: false };
  const parada = new AbortController();
  raiz.addEventListener('mousedown', (evento) => alApretar(c, evento), { signal: parada.signal });
  raiz.addEventListener('click', (evento) => alPulsarMas(c, evento), { signal: parada.signal });
  raiz.addEventListener('click', (evento) => alPulsarFuera(c, evento), { signal: parada.signal });
  raiz.addEventListener('click', (evento) => alPulsarAccion(c, evento), { signal: parada.signal });
  return { cabeceraHtml, cabeceraEscaladaHtml, grandesHtml, soltar: () => parada.abort() };
};
