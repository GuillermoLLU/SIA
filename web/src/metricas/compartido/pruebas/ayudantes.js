import { createApi } from '../../../ui/api.js';
import { asentar, conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { abrirVentana } from '../ventana.js';
import { crearTarjeta } from '../tarjeta.js';
import { ponerLaCapa } from '../capa.js';
import { API_BASE, VENTANA_DE_PRUEBA, VISTA_DE_PRUEBA } from './constantes.js';

export const abrirLaDePrueba = (t) => {
  conDom(t);
  return abrirVentana(VENTANA_DE_PRUEBA);
};

export const pieza = (marca) => document.querySelector(conMarca(marca));

export const pulsar = (elemento) => elemento.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }));

export const apretar = (elemento, clics = 1) => elemento.dispatchEvent(new window.MouseEvent('mousedown', { bubbles: true, cancelable: true, detail: clics }));

const avanceDePrueba = (ultimo, { elapsed, faseMs }) => ({ percent: ultimo?.done ?? 0, left: `${elapsed} ${faseMs}` });

const pintarDePrueba = (el, vista) => { el.textContent = `${vista.percent} ${vista.left}`; };

const tarjetaDePrueba = () => crearTarjeta({ marca: 'tarjeta-de-prueba', avanceDe: avanceDePrueba, pintar: pintarDePrueba });

export const tarjetaEnHora = (t, ahora) => {
  conDom(t);
  t.mock.timers.enable({ apis: ['Date'], now: ahora });
  return tarjetaDePrueba();
};

const responderA = async (avances) => {
  const siguiente = avances.length > 1 ? avances.shift() : avances[0];
  if (siguiente instanceof Error) throw siguiente;
  return new Response(JSON.stringify({ progress: siguiente }), { status: 200 });
};

export const taparLaDePrueba = (t, avances) => {
  conDom(t, VISTA_DE_PRUEBA);
  t.mock.timers.enable({ apis: ['setInterval', 'Date'], now: 0 });
  const pedidas = [];
  t.mock.method(globalThis, 'fetch', async (url, opciones) => {
    pedidas.push(`${opciones.method} ${new URL(url).pathname}`);
    return responderA(avances);
  });
  const raiz = pieza('vista-de-prueba');
  raiz.scrollTop = 120;
  const tarjeta = tarjetaDePrueba();
  return { raiz, tarjeta, pedidas, capa: ponerLaCapa({ raiz, api: createApi(API_BASE, () => ({})) }, tarjeta) };
};

export const pasar = async (t, ms) => {
  t.mock.timers.tick(ms);
  await asentar();
};

export const pedirAlBridge = async (ruta) => ({ progress: { ruta } });

export const modeloQueEnsancha = () => ({ pedidas: [], widen(filas, dimensiones) { this.pedidas.push(dimensiones); return filas.slice(1); } });
