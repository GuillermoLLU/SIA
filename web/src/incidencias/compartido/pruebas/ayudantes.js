import { conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { VENTANA } from './constantes.js';

export const montar = (t) => {
  const ventana = conDom(t, VENTANA);
  const antes = globalThis.FormData;
  globalThis.FormData = ventana.FormData;
  t.after(() => { globalThis.FormData = antes; });
  return { f: document.querySelector(conMarca('ventana')), vacia: document.querySelector(conMarca('vacia')), aviso: document.querySelector(conMarca('aviso')) };
};
