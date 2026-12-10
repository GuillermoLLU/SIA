import fs from 'node:fs';
import { montarLaboratorio } from '../laboratorio.js';
import { createApi } from '../../../ui/api.js';
import { asentar, conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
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
  conDom(t, fragmentos());
  const guardado = new Map(copia === undefined ? [] : [['sia-lab-cache', copia]]);
  const antes = globalThis.localStorage;
  globalThis.localStorage = { getItem: (clave) => guardado.get(clave) ?? null, setItem: (clave, valor) => guardado.set(clave, valor) };
  t.after(() => { globalThis.localStorage = antes; });
  pieza('laboratorio').hidden = false;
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
  return { llamadas, vistos, avisos, laboratorio, guardado };
};

export const pieza = (nombre) => document.querySelector(conMarca(nombre));

export const pulsar = async (nombre) => {
  pieza(nombre).click();
  await asentar();
};

export const tarjetas = () => [...document.querySelectorAll('[data-borrador], [data-skill]')];

const textoDe = (tarjeta, nombre) => tarjeta.querySelector(conMarca(nombre)).textContent;

export const fichaDe = (tarjeta) => [textoDe(tarjeta, 'titulo-de-skill'), [...tarjeta.querySelectorAll(conMarca('etiqueta'))].map((etiqueta) => etiqueta.textContent), textoDe(tarjeta, 'descripcion-de-skill'), textoDe(tarjeta, 'pie-de-skill')];

export const abrir = async (indice) => {
  tarjetas()[indice].click();
  await asentar();
};

export const entrar = async (montado, indice) => {
  await montado.laboratorio.mostrar();
  if (indice !== undefined) await abrir(indice);
};

export const escribir = (texto) => {
  pieza('contenido-del-fichero').value = texto;
  pieza('contenido-del-fichero').dispatchEvent(new window.Event('input'));
};

export const pestanas = () => [...document.querySelectorAll(`[data-fichero], ${conMarca('anadir-fichero')}`)].map((boton) => [boton.dataset.fichero, boton.textContent, boton.classList.contains('active')]);

const pestana = (ruta) => document.querySelector(`[data-fichero="${ruta}"]`);

export const quitarPestana = async (ruta) => {
  pestana(ruta).querySelector(conMarca('quitar-fichero')).click();
  await asentar();
};

export const pulsarPestana = async (ruta) => {
  pestana(ruta).click();
  await asentar();
};

export const claves = (llamadas) => llamadas.map(({ clave }) => clave);

export const retenida = (respuesta) => {
  const retencion = Promise.withResolvers();
  return { ruta: () => retencion.promise, soltar: async () => { retencion.resolve(respuesta); await asentar(); } };
};

const opciones = () => [...pieza('visibilidad').querySelectorAll('[data-pick-opt]')];

export const opcionesDeVisibilidad = () => opciones().map((opcion) => opcion.dataset.pickOpt);

export const visibilidadElegida = () => opciones().find((opcion) => opcion.getAttribute('aria-selected') === 'true').dataset.pickOpt;

export const botonDeVisibilidad = () => pieza('visibilidad').querySelector('[data-pick-btn]');

export const abrirVisibilidad = async () => {
  botonDeVisibilidad().click();
  await asentar();
};

export const elegirVisibilidad = async (valor) => {
  opciones().find((opcion) => opcion.dataset.pickOpt === valor).click();
  await asentar();
};

export const estado = () => [pieza('estado-de-la-skill').textContent, pieza('estado-de-la-skill').classList.contains('dirty')];
