import { createApi } from '../../../ui/api.js';
import { conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { abrirConstruirSql } from '../construir-sql.js';
import { AHORA, API_BASE } from './constantes.js';

export const redQueApunta = (t, responder) => {
  const pedidas = [];
  t.mock.method(globalThis, 'fetch', async (url) => {
    pedidas.push(new URL(url).search);
    const { status, body } = await responder();
    return new Response(JSON.stringify(body), { status });
  });
  return pedidas;
};

export const abrirLaConsulta = (t, responder) => {
  conDom(t);
  const pedidas = redQueApunta(t, responder);
  const avisos = [];
  abrirConstruirSql({ api: createApi(API_BASE, () => ({})), avisar: (texto) => avisos.push(texto), ahora: () => AHORA });
  return { pedidas, avisos };
};

export const pieza = (marca) => document.querySelector(conMarca(marca));

export const boton = (atributo, valor) => document.querySelector(`[${atributo}="${valor}"]`);

export const pulsar = (elemento, clics) => elemento.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true, detail: clics }));

export const apretar = (elemento) => elemento.dispatchEvent(new window.MouseEvent('mousedown', { bubbles: true, cancelable: true }));

export const conPortapapeles = (t, escribir) => {
  Object.defineProperty(navigator, 'clipboard', { value: { writeText: escribir }, configurable: true });
  t.after(() => delete navigator.clipboard);
};

export const pendiente = () => {
  const promesa = {};
  promesa.cuando = new Promise((listo) => { promesa.soltar = listo; });
  return promesa;
};
