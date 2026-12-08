import { conDom, pulsar } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { crearPantalla } from '../pantalla-de-trabajo.js';
import { ALTO, ALTO_ENTERO, HTML, PARTES } from './constantes.js';

export const montar = (t, conPartes = PARTES) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  conDom(t, HTML);
  const raiz = document.querySelector(conMarca('mesa'));
  const sucesos = [];
  const pantalla = crearPantalla(raiz, { alEnsenarSeguimiento: () => sucesos.push('seguimiento'), alEnsenarCategorizacion: () => sucesos.push('categorizacion'), alVolver: () => sucesos.push('volver') });
  pantalla.abrir(conPartes);
  return { raiz, pantalla, sucesos, pagina: () => raiz.querySelector(conMarca('pantalla-de-trabajo')), datos: () => raiz.querySelector(conMarca('datos')) };
};

export const clicar = (elemento) => pulsar(elemento, 'click');

export const dobleClic = (elemento) => [1, 2].forEach((detail) => elemento.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true, detail })));

export const pestana = (raiz, clave) => raiz.querySelector(`[data-wtab="${clave}"]`);

export const pestanas = (raiz) => [...raiz.querySelectorAll('[data-wtab]')].map((b) => `${b.dataset.wtab}:${b.getAttribute('aria-selected')}`);

export const panelesALaVista = (raiz) => [...raiz.querySelectorAll('[data-wpanel]')].filter((p) => !p.hidden).map((p) => p.dataset.wpanel);

export const medir = (elemento) => Object.defineProperties(elemento, { offsetHeight: { value: ALTO }, scrollHeight: { value: ALTO_ENTERO } });

export const acabarTransicion = (elemento, propertyName) => elemento.dispatchEvent(Object.assign(new window.Event('transitionend'), { propertyName }));

export const otroFotograma = () => new Promise((listo) => { window.requestAnimationFrame(listo); });

export const rotulo = (boton) => [boton.title, boton.getAttribute('aria-label')];
