import fs from 'node:fs';
import { montarLaboratorio } from '../laboratorio.js';
import { createApi } from '../../../ui/api.js';
import { asentar, conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { redFalsa } from '../../../ui/pruebas/ayudantes-red.js';
import { ABRIR, API_BASE, DUENO, INDEX } from './constantes.js';

const fragmentos = () => {
  const html = fs.readFileSync(INDEX, 'utf8');
  return [/<div class="window view" id="view-lab"[\s\S]*?<\/textarea>\s*<\/div>\s*<\/div>/, /<div class="lab-catalog"[\s\S]*?id="lab-cards"[\s\S]*?<\/div>\s*<\/div>/].map((patron) => html.match(patron)[0]).join('');
};

const dialogosFalsos = (respuestas) => {
  const vistos = [];
  const responder = (tipo) => async (...argumentos) => {
    vistos.push([tipo, ...argumentos]);
    return tipo === 'alert' ? undefined : respuestas.shift();
  };
  return { vistos, dialogs: { prompt: responder('prompt'), confirm: responder('confirm'), alert: responder('alert') } };
};

export const montar = (t, { rutas = ABRIR, permisos = DUENO, respuestas = [], copia } = {}) => {
  const ventana = conDom(t, fragmentos());
  const guardado = new Map(copia === undefined ? [] : [['sia-lab-cache', copia]]);
  const antes = globalThis.localStorage;
  globalThis.localStorage = { getItem: (clave) => guardado.get(clave) ?? null, setItem: (clave, valor) => guardado.set(clave, valor) };
  t.after(() => { globalThis.localStorage = antes; });
  document.getElementById('view-lab').hidden = false;
  const llamadas = redFalsa(t, rutas);
  const { vistos, dialogs } = dialogosFalsos(respuestas);
  const avisos = [];
  const laboratorio = montarLaboratorio({
    api: createApi(API_BASE, () => ({})),
    dialogs,
    permisos: () => permisos,
    alActualizar: (skills) => avisos.push(['actualizar', skills]),
    alAbrir: () => avisos.push('abrir'),
    alVolver: () => avisos.push('volver'),
  });
  return { ventana, llamadas, vistos, respuestas, avisos, laboratorio, guardado };
};

export const pieza = (selector) => document.querySelector(selector);

export const pulsar = async (selector) => {
  pieza(selector).click();
  await asentar();
};

export const tarjetas = () => [...document.querySelectorAll('#lab-cards .lab-card:not(.new)')];

export const abrir = async (indice) => {
  tarjetas()[indice].click();
  await asentar();
};

export const entrar = async (montado, indice) => {
  await montado.laboratorio.mostrar();
  if (indice !== undefined) await abrir(indice);
};

export const escribir = (texto) => {
  pieza('#lab-textarea').value = texto;
  pieza('#lab-textarea').dispatchEvent(new window.Event('input'));
};

export const pestanas = () => [...document.querySelectorAll('#lab-file-tabs .lab-file-tab')].map((boton) => [boton.textContent, boton.className.trim()]);

const pestana = (texto) => [...document.querySelectorAll('#lab-file-tabs .lab-file-tab')].find((boton) => boton.textContent.startsWith(texto));

export const quitarPestana = async (texto) => {
  pestana(texto).querySelector('.rm').click();
  await asentar();
};

export const pulsarPestana = async (texto) => {
  pestana(texto).click();
  await asentar();
};

export const claves = (llamadas) => llamadas.map(({ clave }) => clave);

export const retenida = (respuesta) => {
  const retencion = Promise.withResolvers();
  return { ruta: () => retencion.promise, soltar: async () => { retencion.resolve(respuesta); await asentar(); } };
};

export const enElCampo = (valor) => {
  pieza('#lab-scope [name="scope"]').value = valor;
};

export const estado = () => [pieza('#lab-state').textContent, pieza('#lab-state').className.trim()];
