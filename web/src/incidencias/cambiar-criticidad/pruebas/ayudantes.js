import { conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { crearCambioDeCriticidad } from '../cambiar-criticidad.js';
import { HTML, ISSUE } from './constantes.js';

export const montar = (t) => {
  const ventana = conDom(t, HTML);
  const antes = globalThis.FormData;
  globalThis.FormData = ventana.FormData;
  t.after(() => { globalThis.FormData = antes; });
  const raiz = document.querySelector(conMarca('mesa'));
  const sucesos = [];
  const criticidad = crearCambioDeCriticidad(raiz, { avisar: (texto) => sucesos.push(['aviso', texto]) });
  const alCerrar = () => {
    sucesos.push(['cerrada']);
    criticidad.cerrar();
    raiz.querySelector(conMarca('ventana-de-cambiar-criticidad')).remove();
  };
  criticidad.abrir(ISSUE, alCerrar);
  return { raiz, criticidad, sucesos, f: () => raiz.querySelector('[data-act-form="priority"]') };
};

const lanzar = (elemento, tipo) => elemento.dispatchEvent(new window.Event(tipo, { bubbles: true, cancelable: true }));

export const elegir = (f, valor) => {
  f.elements.priority.value = valor;
  lanzar(f.elements.priority, 'input');
};

export const escribir = (f, valor) => {
  f.elements.comment.value = valor;
  lanzar(f.elements.comment, 'input');
};

export const enviar = (f) => {
  const evento = new window.Event('submit', { bubbles: true, cancelable: true });
  f.dispatchEvent(evento);
  return evento;
};

export const apagado = (f) => f.querySelector(conMarca('guardar-la-criticidad')).disabled;

export const falta = (f) => f.querySelector(conMarca('falta-para-guardar-la-criticidad')).textContent;
