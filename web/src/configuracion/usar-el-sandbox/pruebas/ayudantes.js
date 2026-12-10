import { conDom, vaciarColas } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { montarUsarElSandbox } from '../usar-el-sandbox.js';
import { HTML } from './constantes.js';

export const pieza = (marca) => document.querySelector(conMarca(marca));

// respuestas: lo que da la API a cada petición, por orden (un Error, que falla); la primera, la del arranque
export const montar = async (t, respuestas) => {
  conDom(t, HTML);
  const peticiones = [], ganchos = [];
  const api = async (ruta, opciones = {}) => {
    peticiones.push([opciones.method || 'GET', ruta, opciones.body ?? null]);
    const r = respuestas.shift();
    if (r instanceof Error) throw r;
    return r;
  };
  await montarUsarElSandbox({ api, configuracion: { onOpen: (fn) => ganchos.push(fn) } });
  return { peticiones, abrir: async () => { for (const fn of ganchos) await fn(); } };
};

export const clic = async (marca, detalle = 1) => {
  pieza(marca).dispatchEvent(new window.MouseEvent('click', { detail: detalle, bubbles: true }));
  await vaciarColas();
};

export const cambiar = async (marca, marcado) => {
  pieza(marca).checked = marcado;
  pieza(marca).dispatchEvent(new window.Event('change', { bubbles: true }));
  await vaciarColas();
};

export const estado = (marca) => [pieza(marca).textContent, pieza(marca).className];

// lo que se ve: encendido, el distintivo, la tarjeta marcada, «Probar Remedy» y la etiqueta
export const loQueSeVe = () => [pieza('usar-el-sandbox').checked, pieza('distintivo-del-sandbox').hidden, pieza('tarjeta-del-sandbox').classList.contains('on'), pieza('probar-el-sandbox').hidden, pieza('estado-del-interruptor').textContent];
