import '../compartido/tarjeta.css';
import '../compartido/menu.css';
import './acciones-de-la-issue.css';
import { alPulsarAccion } from './ayudantes-acciones.js';
import { alApretar, alPulsarFuera, alPulsarMas } from './ayudantes-menu.js';
import { cabeceraEscaladaHtml, cabeceraHtml, grandesHtml } from './ayudantes-vista.js';

export const crearAcciones = (raiz, { avisarDelFallo, alElegir }) => {
  const c = { raiz, avisarDelFallo, alElegir, dejarDeEscuchar: null, apretoDentro: false };
  raiz.addEventListener('mousedown', (evento) => alApretar(c, evento));
  raiz.addEventListener('click', (evento) => alPulsarMas(c, evento));
  raiz.addEventListener('click', (evento) => alPulsarFuera(c, evento));
  raiz.addEventListener('click', (evento) => alPulsarAccion(c, evento));
  return { cabeceraHtml, cabeceraEscaladaHtml, grandesHtml };
};
