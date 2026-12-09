import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { montarBarraDeArriba } from '../barra-de-arriba.js';
import { HTML, LOGO } from './constantes.js';
import { conDom } from '../../../ui/pruebas/ayudantes-dom.js';

export const montar = (t, persona) => {
  conDom(t, HTML);
  const pulsados = [];
  const boton = (id) => { const b = document.getElementById(id); b.addEventListener('click', () => pulsados.push(id)); return b; };
  const barra = montarBarraDeArriba(document.querySelector('.app'), { persona, chat: boton('chat'), configuracion: boton('configuracion'), candado: boton('candado'), logo: LOGO });
  return { barra, pulsados };
};

export const pieza = (marca) => document.querySelector(conMarca(marca));

export const clasesDelCuerpo = () => [...document.body.classList].sort();

export const conMedidas = () => {
  Object.defineProperty(pieza('recorrido-del-candado'), 'clientWidth', { value: 132 });
  Object.defineProperty(pieza('abrir-configuracion'), 'offsetWidth', { value: 32 });
  pieza('abrir-configuracion').setPointerCapture = () => {};
};

export const puntero = (tipo, x, boton = 0) => pieza('abrir-configuracion').dispatchEvent(new window.PointerEvent(tipo, { clientX: x, button: boton, pointerId: 1, bubbles: true }));

export const estadoDelArrastre = () => [pieza('recorrido-del-candado').classList.contains('sliding'), pieza('abrir-configuracion').style.transform, document.body.style.getPropertyValue('--veil'), document.body.classList.contains('slide-lock')];

export const dobleClic = (marca) => {
  pieza(marca).dispatchEvent(new window.MouseEvent('click', { detail: 1, bubbles: true }));
  pieza(marca).dispatchEvent(new window.MouseEvent('click', { detail: 2, bubbles: true }));
};
