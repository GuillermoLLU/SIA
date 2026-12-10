import { createApi } from '../../../ui/api.js';
import { conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { redFalsa } from '../../../ui/pruebas/ayudantes-red.js';
import { crearReclamacion } from '../reclamar-respuesta.js';
import { API_BASE, DEL_PROVEEDOR, HTML } from './constantes.js';

export const montar = (t, { rutas = {} } = {}) => {
  conDom(t, HTML);
  const llamadas = redFalsa(t, rutas);
  const raiz = document.querySelector(conMarca('mesa'));
  const sucesos = [];
  const reclamacion = crearReclamacion(raiz, { api: createApi(API_BASE, () => ({})), avisar: (texto) => sucesos.push(['aviso', texto]), alAnotar: async () => { sucesos.push(['anotada']); } });
  const alCerrar = () => {
    sucesos.push(['cerrada']);
    reclamacion.cerrar();
    raiz.querySelector(conMarca('ventana-de-la-reclamacion')).remove();
  };
  reclamacion.abrir(DEL_PROVEEDOR, alCerrar);
  return { raiz, reclamacion, llamadas, sucesos, cerrarLaVentana: alCerrar, f: () => raiz.querySelector('[data-act-form="chase"]') };
};

export const escribir = (f, valor) => {
  const caja = f.querySelector(conMarca('lo-que-se-reclama'));
  caja.value = valor;
  caja.dispatchEvent(new window.Event('input', { bubbles: true }));
};

export const enviar = (f) => {
  const evento = new window.Event('submit', { bubbles: true, cancelable: true });
  f.dispatchEvent(evento);
  return evento;
};

export const error = (f) => {
  const caja = f.querySelector(conMarca('error-de-la-reclamacion'));
  return caja.hidden ? null : caja.textContent;
};
