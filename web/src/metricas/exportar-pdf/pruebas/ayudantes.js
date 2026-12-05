import { asentar, conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { abrirExportarPdf } from '../exportar-pdf.js';
import { contenidoDe } from './ayudantes-contenido.js';
import { GENERADO, LOGO, OPCIONES, VARS } from './constantes.js';

export const abrirLaVistaPrevia = (t, elegidas) => {
  conDom(t);
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'], now: GENERADO.getTime() });
  const avisos = [];
  abrirExportarPdf({ opciones: OPCIONES, elegidas, contenidoDe, logo: LOGO, vars: VARS, avisar: (texto) => avisos.push(texto) });
  return avisos;
};

export const pieza = (marca) => document.querySelector(conMarca(marca));

export const de = (selector) => document.querySelector(selector);

export const fichas = () => [...document.querySelectorAll('[data-key]')].map((ficha) => ficha.dataset.key);

export const marcadasAlArrastrar = () => [...document.querySelectorAll('[data-key]')].filter((ficha) => ficha.classList.contains('mt-chip-drag') || ficha.classList.contains('mt-chip-over')).map((ficha) => ficha.dataset.key);

export const pulsar = (elemento, clics = 1) => elemento.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true, detail: clics }));

export const teclear = (elemento, key) => elemento.dispatchEvent(new window.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));

export const arrastrar = (tipo, elemento, clientX = 0) => {
  const evento = new window.Event(tipo, { bubbles: true, cancelable: true });
  const datos = [];
  Object.defineProperty(evento, 'dataTransfer', { value: { datos, effectAllowed: '', setData: (formato, valor) => datos.push([formato, valor]) } });
  Object.defineProperty(evento, 'clientX', { value: clientX });
  elemento.dispatchEvent(evento);
  return evento;
};

export const cargarElMarco = async (t) => {
  pieza('informe-de-la-vista-previa').dispatchEvent(new window.Event('load'));
  t.mock.timers.tick(300);
  await asentar();
};

export const conEscritorio = (respuesta) => {
  const guardados = [];
  window.sia = { savePdf: async (documento, titulo) => { guardados.push(titulo); return respuesta; } };
  return guardados;
};

export const informe = () => pieza('informe-de-la-vista-previa').srcdoc;

export const conImpresora = () => {
  const impresiones = [];
  const ventana = pieza('informe-de-la-vista-previa').contentWindow;
  ventana.focus = () => impresiones.push('foco');
  ventana.print = () => impresiones.push('impreso');
  return impresiones;
};
