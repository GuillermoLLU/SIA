import { createApi } from '../../../ui/api.js';
import { asentar, conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { redFalsa } from '../../../ui/pruebas/ayudantes-red.js';
import { crearCogida } from '../coger-siguiente.js';
import { API_BASE, HTML, RUTAS } from './constantes.js';

export const montar = (t, { rutas = {} } = {}) => {
  conDom(t, HTML);
  const llamadas = redFalsa(t, { ...RUTAS, ...rutas });
  const raiz = document.querySelector(conMarca('mesa'));
  const sucesos = [];
  const cogida = crearCogida(raiz, {
    api: createApi(API_BASE, () => ({})),
    avisar: (texto) => sucesos.push(['aviso', texto]),
    avisarDelFallo: (texto) => sucesos.push(['fallo', texto]),
    alCoger: async () => { sucesos.push(['al día']); },
    abrirIssue: (id) => sucesos.push(['abierta', id]),
  });
  raiz.querySelector(conMarca('hoy')).innerHTML = cogida.botonHtml({ quedan: true, puedeCoger: true });
  return { raiz, cogida, llamadas, sucesos, boton: () => raiz.querySelector('[data-take]') };
};

export const clicar = async (elemento) => {
  elemento.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  await asentar();
};
