import { createApi } from '../../../ui/api.js';
import { asentar, conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { redFalsa } from '../../../ui/pruebas/ayudantes-red.js';
import { crearMirada } from '../mirar-los-jira.js';
import { API_BASE, HTML, MIRADO } from './constantes.js';

export const montar = (t, { rutas = MIRADO, alMirar = async () => {} } = {}) => {
  conDom(t, HTML);
  const llamadas = redFalsa(t, rutas);
  const raiz = document.querySelector(conMarca('mesa'));
  const sucesos = [];
  const mirada = crearMirada(raiz, {
    api: createApi(API_BASE, () => ({})),
    avisar: (texto) => sucesos.push(['aviso', texto]),
    avisarDelFallo: (texto) => sucesos.push(['fallo', texto]),
    alMirar: async () => { sucesos.push(['al día']); await alMirar(); },
  });
  raiz.querySelector(conMarca('seguimiento')).innerHTML = mirada.boton;
  return { raiz, mirada, llamadas, sucesos, boton: () => raiz.querySelector('[data-refresh]') };
};

export const clicar = async (elemento) => {
  elemento.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  await asentar();
};

export const mesaCaida = async (mensaje) => {
  throw new Error(mensaje);
};
