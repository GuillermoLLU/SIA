import { createApi } from '../../../ui/api.js';
import { asentar, conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { abrirCargarCsv } from '../cargar-csv.js';
import { crearTarjeta } from '../ayudantes-tarjeta.js';
import { API_BASE, HTML } from './constantes.js';

const responderA = async (respuestas, clave, senal) => {
  const { status, body } = await respuestas[clave](senal);
  return new Response(JSON.stringify(body), { status });
};

const redDeLaCarga = (t, respuestas) => {
  const pedidas = [];
  t.mock.method(globalThis, 'fetch', async (url, opciones) => {
    const { pathname, search } = new URL(url);
    pedidas.push({ clave: `${opciones.method} ${pathname}${search}`, cuerpo: opciones.body, tipo: opciones.headers['Content-Type'] });
    return responderA(respuestas, `${opciones.method} ${pathname}`, opciones.signal);
  });
  return pedidas;
};

export const montarMetricas = (t, respuestas, alCargar) => {
  conDom(t, HTML);
  t.mock.timers.enable({ apis: ['setInterval', 'setTimeout', 'Date'], now: 0 });
  const pedidas = redDeLaCarga(t, respuestas);
  const raiz = document.querySelector(conMarca('metricas'));
  const sucesos = [];
  abrirCargarCsv({ raiz, api: createApi(API_BASE, () => ({})), avisar: (texto) => sucesos.push(['aviso', texto]), alCargar: () => alCargar(sucesos), ahora: () => Date.now() });
  return { raiz, pedidas, sucesos };
};

export const recargando = async (sucesos) => { sucesos.push(['cargar']); };

export const pieza = (marca) => document.querySelector(conMarca(marca));

export const fichero = (nombre, contenido) => new window.File([contenido], nombre, { type: 'text/csv' });

export const elegir = (archivo) => {
  const entrada = pieza('fichero-del-csv');
  Object.defineProperty(entrada, 'files', { value: archivo ? [archivo] : [], configurable: true });
  entrada.dispatchEvent(new window.Event('change'));
};

export const arrastrar = (tipo, archivos) => {
  const evento = new window.Event(tipo, { bubbles: true, cancelable: true });
  Object.defineProperty(evento, 'dataTransfer', { value: { files: archivos } });
  pieza('elegir-el-csv').dispatchEvent(evento);
  return evento;
};

export const pulsar = (elemento) => elemento.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }));

export const apretar = (elemento) => elemento.dispatchEvent(new window.MouseEvent('mousedown', { bubbles: true, cancelable: true }));

export const pasar = async (t, ms) => {
  t.mock.timers.tick(ms);
  await asentar();
};

export const respondeCon = (status, body) => async () => ({ status, body });

export const hastaQueSeCorte = (senal) => new Promise((_, fallar) => senal.addEventListener('abort', () => fallar(new DOMException('cortada', 'AbortError'))));

export const enEspera = () => {
  const espera = {};
  espera.cuando = new Promise((listo) => { espera.soltar = listo; });
  return espera;
};

export const avances = (...lista) => async () => {
  const siguiente = lista.length > 1 ? lista.shift() : lista[0];
  if (siguiente instanceof Error) throw siguiente;
  return { status: 200, body: { progress: siguiente } };
};

export const tarjetaConReloj = () => {
  const reloj = { ms: 0 };
  return { reloj, tarjeta: crearTarjeta(0, () => {}, () => reloj.ms) };
};

export const de = (tarjeta, marca) => tarjeta.el.querySelector(conMarca(marca)).textContent;

export const subidaQueSePuedeCortar = (espera) => (senal) => new Promise((listo, fallar) => {
  espera.cuando.then(listo);
  senal.addEventListener('abort', () => fallar(new DOMException('cortada', 'AbortError')));
});
