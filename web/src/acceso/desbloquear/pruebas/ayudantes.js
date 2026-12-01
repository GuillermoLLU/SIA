import { crearCasillas } from '../casillas.js';
import { crearPuerta } from '../puerta.js';
import { conDom, escribir, vaciarColas } from '../../compartido/pruebas/ayudantes-dom.js';
import { CORP, LOGO } from './constantes.js';

export const apiQueResponde = (...respuestas) => {
  const llamadas = [];
  const api = async (ruta, opciones) => {
    llamadas.push([ruta, opciones]);
    const respuesta = respuestas.shift();
    if (respuesta === 'pendiente') return new Promise(() => {});
    if (respuesta) throw Object.assign(new Error('fallo'), respuesta);
    return { locked: false };
  };
  return { api, llamadas };
};

export const abrirPuerta = (t, api, opciones) => {
  conDom(t);
  t.mock.timers.enable({ apis: ['setTimeout', 'setInterval'] });
  const puerta = crearPuerta({ api, logoHtml: LOGO, corpHtml: CORP });
  let abierta = false;
  const promesa = puerta.abrir(opciones).then(() => { abierta = true; });
  return { puerta, promesa, abierta: () => abierta, gate: () => document.getElementById('lock-gate'), campo: () => document.getElementById('lock-key') };
};

export const teclearPin = async (campo, pin) => {
  escribir(campo, pin);
  await vaciarColas();
};

export const montarCasillas = (t, largo = 4) => {
  conDom(t);
  const llenos = [];
  const casillas = crearCasillas(largo, (pin) => llenos.push(pin));
  document.body.append(casillas.el);
  return { casillas, llenos, celdas: () => [...casillas.el.querySelectorAll('.cell')] };
};

export const clases = (celdas) => celdas.map((celda) => celda.className);
