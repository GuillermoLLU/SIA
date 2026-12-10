import { asentar, conDom, tecla } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { crearAcciones } from '../acciones-de-la-issue.js';
import { HTML, ISSUE } from './constantes.js';

export const montar = (t, { alAbrir = async () => {} } = {}) => {
  conDom(t, HTML);
  const raiz = document.querySelector(conMarca('mesa'));
  const sucesos = [];
  const acciones = crearAcciones(raiz, {
    avisarDelFallo: (texto) => sucesos.push(['fallo', texto]),
    alElegir: async (clave) => { sucesos.push(['elegida', clave]); await alAbrir(); },
  });
  raiz.querySelector(conMarca('cabecera')).innerHTML = acciones.cabeceraHtml(ISSUE, true);
  return { raiz, sucesos, de: (selector) => raiz.querySelector(selector), abierto: () => raiz.querySelector('[data-more]').getAttribute('aria-expanded') };
};

export const clicar = async (elemento, detail = 0) => {
  elemento.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true, detail }));
  await asentar();
};

export const apretar = async (elemento) => {
  elemento.dispatchEvent(new window.MouseEvent('mousedown', { bubbles: true, cancelable: true }));
  await asentar();
};

export const pulsarEscape = async () => {
  tecla(document, 'Escape');
  await asentar();
};

export const fallaAlAbrir = async (mensaje) => {
  throw new Error(mensaje);
};

export const issue = (cambios = {}) => ({ ...ISSUE, ...cambios });

export const nombresDelMenu = (html) => [...html.match(/<div class="iss-more-menu" id="iss-more-menu" hidden>([^]*?)<\/div><\/div>/)[1].matchAll(/<b>([^<]+)<\/b>/g)].map((m) => m[1]);
