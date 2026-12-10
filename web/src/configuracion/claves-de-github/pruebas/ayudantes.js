import { conDom, escribir, vaciarColas } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { montarClavesDeGithub } from '../claves-de-github.js';
import { HTML } from './constantes.js';

export const pieza = (marca) => document.querySelector(conMarca(marca));

export const montar = (t, respuestas) => {
  conDom(t, HTML);
  const peticiones = [], ganchos = [];
  const api = async (ruta, opciones = {}) => {
    peticiones.push([opciones.method || 'GET', opciones.body ?? null]);
    const r = respuestas.shift();
    if (r instanceof Error) throw r;
    return r;
  };
  montarClavesDeGithub({ api, configuracion: { onOpen: (fn) => ganchos.push(fn) } });
  return { peticiones, abrir: async () => { for (const fn of ganchos) await fn(); } };
};

const pulsar = async (elemento, detalle) => {
  elemento.dispatchEvent(new window.MouseEvent('click', { detail: detalle, bubbles: true }));
  await vaciarColas();
};

export const clic = (marca, detalle = 1) => pulsar(pieza(marca), detalle);

export const enLaFila = (n, marca, detalle = 1) => pulsar(pieza('claves-de-github').children[n].querySelector(conMarca(marca)), detalle);

export const filas = () => [...pieza('claves-de-github').children].map((f) => [f.className, f.textContent]);

export const estado = () => [pieza('estado-de-github').textContent, pieza('estado-de-github').className];

export const escribirClave = (nombre, token) => {
  escribir(pieza('nombre-de-la-clave'), nombre);
  escribir(pieza('token-de-github'), token);
};
