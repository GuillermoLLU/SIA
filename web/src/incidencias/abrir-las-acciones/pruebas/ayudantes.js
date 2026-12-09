import { conDom, pulsar } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { crearVentanas } from '../abrir-las-acciones.js';
import { ASISTENTES, ENTRADAS, HTML, ISSUE, MESA, VENTANA } from './constantes.js';

const asistente = (nombre, sucesos) => ({
  abrir: (...args) => { sucesos.push(['abre', nombre, ...args]); return nombre; },
  diagnosticar: (...args) => { sucesos.push(['diagnostica', nombre, ...args]); return nombre; },
  reabrir: (...args) => { sucesos.push(['reabre', nombre, ...args]); return nombre; },
  cerrar: () => sucesos.push(['cierra', nombre]),
});

export const montar = (t, { issue = ISSUE } = {}) => {
  conDom(t, HTML);
  const raiz = document.querySelector(conMarca('mesa'));
  const sucesos = [];
  const ventanas = crearVentanas(raiz, {
    asistentes: Object.fromEntries(ASISTENTES.map((nombre) => [nombre, asistente(nombre, sucesos)])),
    laIssue: () => issue,
    laMesa: () => MESA,
    entradasDeSeguimiento: () => ENTRADAS,
    avisar: (texto) => sucesos.push(['avisa', texto]),
  });
  return { raiz, sucesos, ventanas };
};

export const nombrarCallbacks = (sucesos, ventanas) => sucesos.map((suceso) => suceso.map((x) => (x === ventanas.cerrar ? 'cerrar' : x)));

export const elemento = (raiz, marca) => raiz.querySelector(conMarca(marca));

export const clicar = (raiz, marca, detail = 1) => elemento(raiz, marca).dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true, detail }));

export const apretar = (raiz, marca) => pulsar(elemento(raiz, marca), 'mousedown');

export const ventanaAbierta = (raiz) => Boolean(elemento(raiz, 'fondo'));

export const pintarLaVentana = (raiz) => raiz.insertAdjacentHTML('beforeend', VENTANA);
