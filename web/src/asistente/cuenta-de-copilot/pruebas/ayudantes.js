import { createApi } from '../../../ui/api.js';
import { conDom, vaciarColas } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { redFalsa } from '../../../ui/pruebas/ayudantes-red.js';
import { montarCuentaDeCopilot } from '../cuenta-de-copilot.js';
import { API_BASE, COMO_VA, CUENTA, PANEL, SIN_ENTRADA, SIN_SESION } from './constantes.js';

export const bien = (body) => () => ({ status: 200, body });

export const mal = (error) => () => ({ status: 500, body: { error } });

export const aLaEspera = () => {
  const respuesta = Promise.withResolvers();
  return { ruta: () => respuesta.promise, dar: (body) => respuesta.resolve({ status: 200, body }) };
};

export const pieza = (marca) => document.querySelector(conMarca(marca));

export const asentar = async () => {
  for (let i = 0; i < 5; i += 1) await vaciarColas();
};

export const pulsar = async (marca) => {
  pieza(marca).click();
  await asentar();
};

export const estado = () => [pieza('estado-de-copilot').textContent, pieza('estado-de-copilot').className, pieza('insignia-de-copilot').textContent, pieza('insignia-de-copilot').className];

export const montar = (t, { rutas = {}, confirmar = true } = {}) => {
  t.mock.timers.enable({ apis: ['setInterval'] });
  conDom(t, PANEL);
  const red = { [CUENTA]: bien(SIN_SESION), [COMO_VA]: bien(SIN_ENTRADA), ...rutas };
  const llamadas = redFalsa(t, red);
  const avisos = [];
  const confirmaciones = [];
  const secciones = [];
  montarCuentaDeCopilot({
    api: createApi(API_BASE, () => ({})),
    toast: Object.assign((...aviso) => avisos.push(aviso), { error: (texto) => avisos.push(['error', texto]) }),
    dialogs: { confirm: async (...argumentos) => { confirmaciones.push(argumentos); return confirmar; } },
    settings: { onPane: (accion) => secciones.push(accion) },
  });
  const abrir = async (seccion = 'proveedores') => {
    secciones.forEach((accion) => accion(seccion));
    await asentar();
  };
  const esperar = async (ms) => {
    t.mock.timers.tick(ms);
    await asentar();
  };
  return { red, llamadas, avisos, confirmaciones, abrir, esperar, claves: () => llamadas.map(({ clave }) => clave) };
};

export const conPortapapeles = (t, escribir) => {
  const antes = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { clipboard: { writeText: escribir } } });
  t.after(() => Object.defineProperty(globalThis, 'navigator', antes));
};
