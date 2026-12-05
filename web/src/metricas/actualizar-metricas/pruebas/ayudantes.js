import { createApi } from '../../../ui/api.js';
import { asentar, conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { prepararActualizarMetricas } from '../actualizar-metricas.js';
import { crearLaTarjeta } from '../ayudantes-tarjeta.js';
import { API_BASE, HTML } from './constantes.js';

const siguiente = (lista) => (lista.length > 1 ? lista.shift() : lista[0]);

const redDeLaActualizacion = (t, respuestas) => {
  const pedidas = [];
  t.mock.method(globalThis, 'fetch', async (url, opciones) => {
    const clave = `${opciones.method} ${new URL(url).pathname}`;
    pedidas.push({ clave, cuerpo: opciones.body });
    const { status, body } = await siguiente(respuestas[clave])();
    return new Response(JSON.stringify(body), { status });
  });
  return pedidas;
};

export const montarMetricas = (t, respuestas) => {
  conDom(t, HTML);
  t.mock.timers.enable({ apis: ['setInterval', 'setTimeout', 'Date'], now: 0 });
  const pedidas = redDeLaActualizacion(t, respuestas);
  const raiz = document.querySelector(conMarca('metricas'));
  const sucesos = [];
  const actualizar = prepararActualizarMetricas({
    raiz,
    api: createApi(API_BASE, () => ({})),
    avisar: (texto) => sucesos.push(['aviso', texto]),
    alEmpezar: () => sucesos.push(['empezar']),
    alFallar: () => sucesos.push(['soltar']),
    alAcabar: (datos) => sucesos.push(['abrir', datos]),
  });
  return { raiz, pedidas, sucesos, actualizar };
};

export const clavesDe = (pedidas) => pedidas.map((pedida) => pedida.clave);

export const pieza = (marca) => document.querySelector(conMarca(marca));

export const pulsar = (elemento) => elemento.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }));

export const apretar = (elemento) => elemento.dispatchEvent(new window.MouseEvent('mousedown', { bubbles: true, cancelable: true }));

export const pasar = async (t, ms) => {
  t.mock.timers.tick(ms);
  await asentar();
};

export const respondeCon = (status, body) => [async () => ({ status, body })];

export const enOrden = (...respuestas) => respuestas.map((respuesta) => async () => respuesta);

export const enEspera = () => {
  const espera = {};
  espera.cuando = new Promise((listo) => { espera.soltar = listo; });
  espera.respuesta = [() => espera.cuando];
  return espera;
};

export const fallaLaRed = () => [async () => { throw new TypeError('Failed to fetch'); }];

export const avances = (...lista) => lista.map((avance) => async () => {
  if (avance instanceof Error) throw avance;
  return { status: 200, body: { progress: avance } };
});

export const tarjetaEnHora = (t, ahora) => {
  conDom(t);
  t.mock.timers.enable({ apis: ['Date'], now: ahora });
  return crearLaTarjeta(() => {});
};

export const de = (tarjeta, marca) => tarjeta.el.querySelector(conMarca(marca));

export const anotarLoPedido = () => {
  const pedidas = [];
  return { pedidas, api: async (ruta, opciones) => { pedidas.push([ruta, opciones]); return { data: { ruta } }; } };
};

export const anotarElFoco = (t) => {
  const opciones = [];
  const enfocar = window.HTMLElement.prototype.focus;
  t.mock.method(window.HTMLElement.prototype, 'focus', function alEnfocar(conQue) {
    opciones.push(conQue);
    return enfocar.call(this, conQue);
  });
  return opciones;
};
