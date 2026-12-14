import { asentar, conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { crearDatos } from '../datos-de-la-issue.js';
import { AHORA, HTML, ISSUE } from './constantes.js';

export const montar = (t) => {
  conDom(t, HTML);
  const raiz = document.querySelector(conMarca('mesa'));
  const cambios = [];
  const datos = crearDatos(raiz, { alCambiarCriticidad: () => cambios.push('cambiar') });
  raiz.querySelector(conMarca('lateral')).innerHTML = datos.tarjetaHtml(ISSUE, AHORA);
  return { raiz, datos, cambios, boton: () => raiz.querySelector('[data-keys-toggle]'), criticidad: () => raiz.querySelector(conMarca('cambiar-criticidad')) };
};

export const clicar = async (elemento, detail = 0) => {
  elemento.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true, detail }));
  await asentar();
};

export const issue = (cambios = {}) => ({ ...ISSUE, ...cambios });
