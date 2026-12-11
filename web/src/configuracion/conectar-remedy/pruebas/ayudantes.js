import { conDom, escribir, vaciarColas } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { montarConectarRemedy } from '../conectar-remedy.js';
import { HTML } from './constantes.js';

export const pieza = (marca) => document.querySelector(conMarca(marca));

// respuestas: lo que da la API a cada petición, por orden (un Error, que falla)
export const montar = (t, respuestas) => {
  conDom(t, HTML);
  const peticiones = [], ganchos = [];
  const api = async (ruta, opciones = {}) => {
    peticiones.push([opciones.method || 'GET', ruta, opciones.body ?? null]);
    const r = respuestas.shift();
    if (r instanceof Error) throw r;
    return r;
  };
  montarConectarRemedy({ api, configuracion: { onOpen: (fn) => ganchos.push(fn) } });
  return { peticiones, abrir: async () => { for (const fn of ganchos) await fn(); } };
};

export const clic = async (marca, detalle = 1) => {
  pieza(marca).dispatchEvent(new window.MouseEvent('click', { detail: detalle, bubbles: true }));
  await vaciarColas();
};

export const estado = (marca) => [pieza(marca).textContent, pieza(marca).className];

export { escribir };
