import { createApi } from '../../../ui/api.js';
import { createDialogs } from '../../../ui/dialog.js';
import { asentar, conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { redFalsa } from '../../../ui/pruebas/ayudantes-red.js';
import { crearDevolucion } from '../devolver-a-la-cola.js';
import { API_BASE, HTML, ISSUE, RUTAS } from './constantes.js';

export const montar = (t, { rutas = {} } = {}) => {
  conDom(t, HTML);
  const llamadas = redFalsa(t, { ...RUTAS, ...rutas });
  const raiz = document.querySelector(conMarca('mesa'));
  const sucesos = [];
  const devolucion = crearDevolucion(raiz, {
    api: createApi(API_BASE, () => ({})),
    dialogos: createDialogs(document.querySelector(conMarca('dialogo'))),
    avisar: (texto) => sucesos.push(['aviso', texto]),
    avisarDelFallo: (texto) => sucesos.push(['fallo', texto]),
    alDevolver: async () => { sucesos.push(['devuelta']); },
    issueAbierta: () => ISSUE,
  });
  return { raiz, devolucion, llamadas, sucesos, boton: () => raiz.querySelector(conMarca('devolver')) };
};

export const clicar = async (elemento) => {
  elemento.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  await asentar();
};
