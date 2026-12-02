import { montarAdministracionDeProyectos } from '../administrar-proyectos.js';
import { createApi } from '../../../ui/api.js';
import { asentar, conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { redFalsa } from '../../../ui/pruebas/ayudantes-red.js';
import { API_BASE, PANEL } from './constantes.js';

export const montar = (t, { rutas = {}, confirmar = true } = {}) => {
  conDom(t, PANEL);
  const llamadas = redFalsa(t, rutas);
  const avisos = [];
  const confirmaciones = [];
  const alAbrir = [];
  montarAdministracionDeProyectos({
    api: createApi(API_BASE, () => ({})),
    toast: (texto) => avisos.push(texto),
    dialogs: { confirm: async (...argumentos) => { confirmaciones.push(argumentos); return confirmar; } },
    settings: { onOpen: (accion) => alAbrir.push(accion) },
  });
  return { llamadas, avisos, confirmaciones, abrirConfiguracion: () => alAbrir.forEach((accion) => accion()) };
};

export const pieza = (selector) => document.querySelector(selector);

export const filas = () => [...document.querySelectorAll('#project-list li')].map((fila) => fila.textContent.replace(/\s+/g, ' ').trim());

export const pulsar = async (selector) => {
  pieza(selector).click();
  await asentar();
};

export const pulsarTecla = async (key) => {
  pieza('#project-name').dispatchEvent(new window.KeyboardEvent('keydown', { key, bubbles: true }));
  await asentar();
};

export const estado = () => [pieza('#project-status').textContent, pieza('#project-status').className];
