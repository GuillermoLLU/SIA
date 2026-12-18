import { crearResolver } from '../resolver-issue.js';
import { createApi } from '../../../ui/api.js';
import { createDialogs } from '../../../ui/dialog.js';
import { asentar, conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { redFalsa } from '../../../ui/pruebas/ayudantes-red.js';
import { API_BASE, AT, COMPLETO, CON_SIN_ANALIZAR, GUARDADO, HTML, INICIO, SUGERENCIA } from './constantes.js';

export const preparar = (t, rutas = {}, inicio = INICIO) => {
  const montado = {};
  t.after(async () => {
    montado.resolver.cerrar();
    await asentar();
  });
  const ventana = conDom(t, HTML, { movimiento: 'reduce' });
  const antes = { FileReader: globalThis.FileReader, Image: globalThis.Image, FormData: globalThis.FormData };
  Object.assign(globalThis, { FileReader: ventana.FileReader, Image: ventana.Image, FormData: ventana.FormData });
  t.after(() => Object.assign(globalThis, antes));
  t.mock.method(URL, 'createObjectURL', () => 'blob:prueba');
  const llamadas = redFalsa(t, { 'GET /api/issues/INC1/resolve': () => ({ status: 200, body: inicio }), 'PUT /api/issues/INC1/draft': () => ({ status: 200, body: { at: AT } }), ...rutas });
  const avisos = [];
  const resueltas = [];
  const ids = [];
  const raiz = document.querySelector(conMarca('mesa'));
  montado.resolver = crearResolver(raiz, { api: createApi(API_BASE, () => ({})), dialogos: createDialogs(document.querySelector(conMarca('dialogo'))), avisar: (texto) => avisos.push(texto), alResolver: (id) => { ids.push(id); resueltas.push(avisos.length); } });
  return { ventana, raiz, resolver: montado.resolver, llamadas, avisos, resueltas, ids, f: () => raiz.querySelector('[data-act-form="resolve"]') };
};

export const montar = async (t, { rutas = {}, inicio = INICIO, enlace = null } = {}) => {
  const montado = preparar(t, rutas, inicio);
  const cerradas = [];
  await montado.resolver.abrir('INC1', enlace, () => cerradas.push(true));
  await asentar();
  return { ...montado, cerradas };
};

export const pulsar = async (elemento, detail = 0) => {
  elemento.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true, detail }));
  await asentar();
};

export const escribir = (f, campo, texto) => {
  const editor = f.querySelector(`[data-ed="${campo}"]`);
  editor.textContent = texto;
  editor.dispatchEvent(new window.Event('input', { bubbles: true }));
  return editor;
};

export const pasoDe = (f) => Number(f.dataset.step);

export const visibles = (f) => [...f.querySelectorAll('[data-rstep]')].filter((seccion) => !seccion.hidden).map((seccion) => Number(seccion.dataset.rstep));

export const llamadasA = (llamadas, clave) => llamadas.filter((llamada) => llamada.clave === clave).map((llamada) => llamada.cuerpo);

export const textoDe = (elemento) => elemento.textContent.replace(/\s+/g, ' ').trim();

export const conFicheros = (entrada, ficheros) => {
  Object.defineProperty(entrada, 'files', { value: ficheros, configurable: true });
  entrada.dispatchEvent(new window.Event('change', { bubbles: true }));
};

export const imagen = (nombre = 'a.png', tipo = 'image/png') => new window.File(['png'], nombre, { type: tipo });

export const arrastre = (tipo, objetivo, { tipos = ['Files'], ficheros = [], datos = {}, x = 0, y = 0, relacionado = null } = {}) => {
  const evento = new window.Event(tipo, { bubbles: true, cancelable: true });
  const transferencia = { types: tipos, files: ficheros, dropEffect: 'none', effectAllowed: 'none', getData: (clave) => datos[clave] ?? '', setData: (clave, valor) => { datos[clave] = valor; }, setDragImage: () => {} };
  Object.defineProperties(evento, { dataTransfer: { value: transferencia }, clientX: { value: x }, clientY: { value: y }, relatedTarget: { value: relacionado } });
  objetivo.dispatchEvent(evento);
  return evento;
};

export const pegar = (objetivo, ficheros) => {
  const evento = new window.Event('paste', { bubbles: true, cancelable: true });
  Object.defineProperty(evento, 'clipboardData', { value: { files: ficheros } });
  objetivo.dispatchEvent(evento);
  return evento;
};

export const subida = (n, at = '2026-10-28T14:30:00.000Z') => () => ({ status: 200, body: { at, image: { n, name: `i${n}.png`, type: 'image/png', size: 3 } } });

export const error = (f) => {
  const caja = f.querySelector('.iss-act-err');
  return caja.hidden ? null : caja.textContent;
};

export const hasta = async (condicion) => {
  for (let vuelta = 0; vuelta < 400 && !condicion(); vuelta += 1) await new Promise((listo) => { setTimeout(listo, 5); });
  await asentar();
};

export const generado = async (t, rutas = {}, check = INICIO.check) => {
  const montado = await montar(t, { rutas, inicio: { ...INICIO, check, draft: { ...GUARDADO, ...COMPLETO, category: 'bug', images: [], step: 4 } } });
  await pulsar(montado.f().querySelector('[data-step-next]'));
  t.mock.timers.enable({ apis: ['setTimeout'] });
  await pulsar(montado.f().querySelector('[data-generate]'));
  for (const ms of [300, 1000, 1000, 1000, 300]) {
    t.mock.timers.tick(ms);
    await asentar();
  }
  return montado;
};

export const enElInforme = async (t, categoria = '') => {
  const montado = await montar(t, { inicio: { ...INICIO, draft: { ...GUARDADO, ...COMPLETO, category: categoria, images: [], step: 4 } } });
  await pulsar(montado.f().querySelector('[data-step-next]'));
  return montado;
};

export const enElInformeCon = async (t, guardado) => {
  const montado = await montar(t, { inicio: { ...CON_SIN_ANALIZAR, draft: { ...GUARDADO, ...COMPLETO, images: [], step: 4, ...guardado } } });
  await pulsar(montado.f().querySelector('[data-step-next]'));
  return montado;
};

export const motivos = (f) => f.querySelector('[data-unanalyzed]');

export const aviso = (f) => f.querySelector('[data-cat-suggestion]');

export const conSugerencia = (body, status = 200) => ({ [SUGERENCIA]: () => ({ status, body }) });

export const sugerenciaQueTarda = () => {
  const tarda = {};
  tarda.rutas = { [SUGERENCIA]: () => new Promise((listo) => { tarda.contestar = (body) => listo({ status: 200, body }); }) };
  return tarda;
};

export const opcionesVisibles = (f) => [...f.querySelectorAll('[data-pick-opt]')].filter((opcion) => !opcion.hidden).map((opcion) => opcion.dataset.pickOpt);
