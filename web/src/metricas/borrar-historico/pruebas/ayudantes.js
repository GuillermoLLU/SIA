import { createApi } from '../../../ui/api.js';
import { asentar, conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { abrirBorrarHistorico } from '../borrar-historico.js';
import { crearTarjeta } from '../ayudantes-tarjeta.js';
import { API_BASE, HTML } from './constantes.js';

const responderA = async (respuestas, clave) => {
  const { status, body } = await respuestas[clave]();
  return new Response(JSON.stringify(body), { status });
};

const redDelBorrado = (t, respuestas) => {
  const pedidas = [];
  t.mock.method(globalThis, 'fetch', async (url, opciones) => {
    const clave = `${opciones.method} ${new URL(url).pathname}`;
    pedidas.push(clave);
    return responderA(respuestas, clave);
  });
  return pedidas;
};

export const montarMetricas = (t, respuestas) => {
  conDom(t, HTML);
  t.mock.timers.enable({ apis: ['setInterval', 'setTimeout', 'Date'], now: 0 });
  const pedidas = redDelBorrado(t, respuestas);
  const raiz = document.querySelector(conMarca('metricas'));
  const sucesos = [];
  abrirBorrarHistorico({ raiz, api: createApi(API_BASE, () => ({})), avisar: (texto) => sucesos.push(['aviso', texto]), alBorrar: () => sucesos.push(['vaciar']), ahora: () => Date.now() });
  return { raiz, pedidas, sucesos };
};

export const pieza = (marca) => document.querySelector(conMarca(marca));

export const pulsar = (elemento) => elemento.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }));

export const apretar = (elemento) => elemento.dispatchEvent(new window.MouseEvent('mousedown', { bubbles: true, cancelable: true }));

export const confirmar = (encendido) => {
  const interruptor = pieza('confirmar-el-borrado');
  interruptor.checked = encendido;
  interruptor.dispatchEvent(new window.Event('change'));
};

export const pasar = async (t, ms) => {
  t.mock.timers.tick(ms);
  await asentar();
};

export const respondeCon = (status, body) => async () => ({ status, body });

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
  return { reloj, tarjeta: crearTarjeta(0, () => reloj.ms) };
};

export const de = (tarjeta, marca) => tarjeta.el.querySelector(conMarca(marca)).textContent;

export const barra = (tarjeta) => tarjeta.el.querySelector(conMarca('barra-del-borrado'));

export const tarjetaDe = (tarjeta) => tarjeta.el.querySelector(conMarca('tarjeta-del-borrado'));
