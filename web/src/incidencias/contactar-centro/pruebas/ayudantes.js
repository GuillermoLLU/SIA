import { createApi } from '../../../ui/api.js';
import { conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { redFalsa } from '../../../ui/pruebas/ayudantes-red.js';
import { crearContacto } from '../contactar-centro.js';
import { API_BASE, HTML } from './constantes.js';

export const montar = (t, { rutas = {} } = {}) => {
  conDom(t, HTML);
  const llamadas = redFalsa(t, rutas);
  const raiz = document.querySelector(conMarca('mesa'));
  const sucesos = [];
  const contacto = crearContacto(raiz, { api: createApi(API_BASE, () => ({})), avisar: (texto) => sucesos.push(['aviso', texto]), alAnotar: async () => { sucesos.push(['anotada']); } });
  const alCerrar = () => {
    sucesos.push(['cerrada']);
    contacto.cerrar();
    raiz.querySelector(conMarca('ventana-del-contacto')).remove();
  };
  contacto.abrir('INC1', alCerrar);
  return { raiz, contacto, llamadas, sucesos, cerrarLaVentana: alCerrar, f: () => raiz.querySelector('[data-act-form="contact"]') };
};

export const escribir = (f, valor) => {
  const caja = f.querySelector(conMarca('mensaje-al-centro'));
  caja.value = valor;
  caja.dispatchEvent(new window.Event('input', { bubbles: true }));
};

export const enviar = (f) => {
  const evento = new window.Event('submit', { bubbles: true, cancelable: true });
  f.dispatchEvent(evento);
  return evento;
};

export const error = (f) => {
  const caja = f.querySelector(conMarca('error-del-contacto'));
  return caja.hidden ? null : caja.textContent;
};
