import { conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conAlmacen } from '../../compartido/pruebas/ayudantes.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { montarElCambioDeTema } from '../cambiar-de-tema.js';
import { HTML } from './constantes.js';

export const boton = () => document.querySelector(conMarca('claro-u-oscuro'));

export const montar = (t, guardado) => {
  conDom(t, HTML);
  conAlmacen(t);
  if (guardado) localStorage.setItem('sia-theme', guardado);
  montarElCambioDeTema({ boton: boton() });
};

export const pulsar = (detalle = 1) => boton().dispatchEvent(new window.MouseEvent('click', { detail: detalle, bubbles: true }));

export const estado = () => [document.documentElement.dataset.mode, document.documentElement.style.getPropertyValue('--bg'), localStorage.getItem('sia-theme'), JSON.parse(localStorage.getItem('sia-theme-ui')).bg, boton().title, boton().getAttribute('aria-label'), boton().dataset.dark];
