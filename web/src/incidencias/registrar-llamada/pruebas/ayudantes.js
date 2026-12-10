import { createApi } from '../../../ui/api.js';
import { conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { redFalsa } from '../../../ui/pruebas/ayudantes-red.js';
import { crearLlamada } from '../registrar-llamada.js';
import { API_BASE, HTML } from './constantes.js';

export const montar = (t, { rutas = {}, entradas = [], descripcion = '' } = {}) => {
  const ventana = conDom(t, HTML);
  const antes = globalThis.FormData;
  globalThis.FormData = ventana.FormData;
  t.after(() => { globalThis.FormData = antes; });
  const llamadas = redFalsa(t, rutas);
  const raiz = document.querySelector(conMarca('mesa'));
  const sucesos = [];
  const llamada = crearLlamada(raiz, { api: createApi(API_BASE, () => ({})), avisar: (texto) => sucesos.push(['aviso', texto]), alRegistrar: async () => { sucesos.push(['registrada']); } });
  const alCerrar = () => {
    sucesos.push(['cerrada']);
    llamada.cerrar();
    raiz.querySelector(conMarca('ventana-de-la-llamada')).remove();
  };
  llamada.abrir('INC1', entradas, descripcion, alCerrar);
  return { raiz, llamada, llamadas, sucesos, cerrarLaVentana: alCerrar, f: () => raiz.querySelector('[data-act-form="call"]') };
};

export const escribir = (f, nombre, valor) => {
  f.elements[nombre].value = valor;
  f.elements[nombre].dispatchEvent(new window.Event('input', { bubbles: true }));
};

export const enviar = (f, marca) => {
  const evento = new window.SubmitEvent('submit', { bubbles: true, cancelable: true, submitter: f.querySelector(conMarca(marca)) });
  f.dispatchEvent(evento);
  return evento;
};

export const error = (f) => {
  const caja = f.querySelector(conMarca('error-de-la-llamada'));
  return caja.hidden ? null : caja.textContent;
};

export const apagados = (f) => [...f.querySelectorAll('[type=submit]')].map((boton) => boton.disabled);
