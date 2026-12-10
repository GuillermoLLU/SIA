import { detalleDe, nombreDe, resumenDe, sinFicha } from './ayudantes-herramientas.js';
import { HERRAMIENTAS } from './constantes.js';

export const herramientaDe = (datos) => {
  const argumentos = Object(datos.arguments);
  const nombre = nombreDe(datos);
  const ficha = HERRAMIENTAS.get(nombre);
  const detail = detalleDe(nombre, argumentos);
  return ficha ? { name: ficha.nombre, summary: resumenDe(ficha, argumentos), detail } : { name: nombre, summary: sinFicha(datos), detail };
};
