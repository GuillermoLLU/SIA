import { crearEscalador } from '../escalar-issue.js';
import { BUSQUEDA_MS, LLEGADA_MS } from '../constantes.js';
import { createApi } from '../../../ui/api.js';
import { createDialogs } from '../../../ui/dialog.js';
import { FADE_MS } from '../../../ui/wizard.js';
import { asentar, conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { redFalsa } from '../../../ui/pruebas/ayudantes-red.js';
import { AL_ABRIR, AL_GUARDAR, NO_DECODIFICA } from './constantes-pantalla.js';
import { API_BASE, AT, HTML, INICIO, ISSUE } from './constantes.js';

const imagenQueSeDecodifica = () => class {
  set src(url) {
    queueMicrotask(() => (url.includes(NO_DECODIFICA) ? this.onerror : this.onload)?.());
  }
};

export const avanzar = async (t, ...tiempos) => {
  for (const ms of tiempos) {
    t.mock.timers.tick(ms);
    await asentar();
  }
};

export const preparar = (t, rutas = {}, inicio = INICIO) => {
  const montado = {};
  t.after(async () => {
    montado.escalador.soltar();
    await asentar();
  });
  const ventana = conDom(t, HTML, { movimiento: 'reduce' });
  const antes = { FileReader: globalThis.FileReader, Image: globalThis.Image, FormData: globalThis.FormData, CSS: globalThis.CSS };
  Object.assign(globalThis, { FileReader: ventana.FileReader, Image: imagenQueSeDecodifica(), FormData: ventana.FormData, CSS: ventana.CSS });
  t.after(() => Object.assign(globalThis, antes));
  t.mock.timers.enable({ apis: ['setTimeout'] });
  t.mock.method(URL, 'createObjectURL', (fichero) => `blob:${fichero.name}`);
  t.mock.method(URL, 'revokeObjectURL', () => {});
  const llamadas = redFalsa(t, { [AL_ABRIR]: () => ({ status: 200, body: inicio }), [AL_GUARDAR]: () => ({ status: 200, body: { at: AT } }), ...rutas });
  const avisos = [];
  const escaladas = [];
  const raiz = document.querySelector(conMarca('mesa'));
  montado.escalador = crearEscalador(raiz, { api: createApi(API_BASE, () => ({})), dialogos: createDialogs(document.querySelector(conMarca('dialogo'))), avisar: (texto) => avisos.push(texto), alEscalar: (destino, modo) => escaladas.push([destino, modo]) });
  return { raiz, escalador: montado.escalador, llamadas, avisos, escaladas, f: () => raiz.querySelector('[data-act-form="escalate"]') };
};

export const montar = async (t, { rutas = {}, inicio = INICIO, issue = ISSUE, enlace = null } = {}) => {
  const montado = preparar(t, rutas, inicio);
  const cerradas = [];
  const abierto = montado.escalador.abrir(issue, enlace, () => cerradas.push(true));
  await asentar();
  if (montado.f()?.classList.contains('searching')) await avanzar(t, BUSQUEDA_MS, FADE_MS, LLEGADA_MS);
  await abierto;
  return { ...montado, cerradas };
};

export const conBorrador = (t, draft, opciones = {}) => montar(t, { ...opciones, inicio: { ...INICIO, draft } });

export const pulsar = async (elemento, detail = 0) => {
  const evento = new window.MouseEvent('click', { bubbles: true, cancelable: true, detail });
  elemento.dispatchEvent(evento);
  await asentar();
  return evento;
};

export const teclear = (campo, valor) => {
  campo.value = valor;
  campo.dispatchEvent(new window.Event('input', { bubbles: true }));
  return campo;
};

export const escribir = (f, texto) => {
  const editor = f.querySelector('[data-ed="reason"]');
  editor.textContent = texto;
  editor.dispatchEvent(new window.Event('input', { bubbles: true }));
  return editor;
};

export const volcar = (f, html, ...nodos) => {
  const editor = f.querySelector('[data-ed="reason"]');
  editor.innerHTML = html;
  editor.append(...nodos);
  editor.dispatchEvent(new window.Event('input', { bubbles: true }));
  return f.elements.reason.value;
};

export const enviar = async (f) => {
  const evento = new window.Event('submit', { bubbles: true, cancelable: true });
  f.dispatchEvent(evento);
  await asentar();
  return evento;
};

export const aceptar = () => pulsar(document.querySelector(conMarca('aceptar')));

export const cancelar = () => pulsar(document.querySelector(conMarca('cancelar')));

export const dialogo = () => (document.querySelector(conMarca('dialogo')).hidden ? null : [document.querySelector(conMarca('titulo-del-dialogo')).textContent, document.querySelector(conMarca('cuerpo-del-dialogo')).textContent, document.querySelector(conMarca('aceptar')).textContent]);

export const pasoDe = (f) => Number(f.dataset.step);

export const visibles = (f) => [...f.querySelectorAll('[data-rstep]')].filter((seccion) => !seccion.hidden).map((seccion) => Number(seccion.dataset.rstep));

export const llamadasA = (llamadas, clave) => llamadas.filter((llamada) => llamada.clave === clave).map((llamada) => llamada.cuerpo);

export const textoDe = (elemento) => elemento.textContent.replace(/\s+/g, ' ').trim();

export const senalado = (f) => [...f.querySelectorAll(conMarca('aviso-de-lo-que-falta'))].map((nota) => nota.textContent);

export const parpadea = (f) => [...f.querySelectorAll('[data-ed], [name]')].filter((campo) => campo.classList.contains('blink')).map((campo) => campo.dataset.ed ?? campo.getAttribute('name'));

export const error = (f) => {
  const caja = f.querySelector(conMarca('error-de-escalar'));
  return caja.hidden ? null : caja.textContent;
};

export const medidor = (f, campo) => {
  const barra = f.querySelector(`[data-meter="${campo}"]`);
  return [barra.dataset.level, barra.querySelector(conMarca('relleno-del-medidor')).getAttribute('style'), barra.textContent];
};

export const marcas = (f) => [...f.querySelectorAll('[data-step-mark]')].filter((marca) => !marca.hidden).map((marca) => `${marca.dataset.stepMark}${marca.classList.contains('done') ? '+' : ''}${marca.getAttribute('aria-current') ? '*' : ''}${marca.classList.contains('locked') ? '-' : ''}`);

export const pie = (f) => ['[data-step-back]', '[data-step-next]', '[data-confirm-send]', '[data-esc-close]'].map((selector) => f.querySelector(selector)).filter((boton) => !boton.hidden).map(textoDe);

const marcaDeLaFase = (fase) => `${fase.classList.contains('done') ? '+' : ''}${fase.classList.contains('doing') ? '*' : ''}`;

export const cargador = (f) => {
  const caja = f.querySelector('[data-loader]');
  return [caja.hidden, caja.querySelector('[data-loader-title]').textContent, [...caja.querySelectorAll('[data-phases] [data-phase]')].map((fase) => `${textoDe(fase)}${marcaDeLaFase(fase)}`)];
};

export const conFicheros = (entrada, ficheros) => {
  Object.defineProperty(entrada, 'files', { value: ficheros, configurable: true });
  entrada.dispatchEvent(new window.Event('change', { bubbles: true }));
};

export const imagen = (nombre = 'a.png') => new window.File(['png'], nombre, { type: 'image/png' });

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

export const cursorEn = (nodo, desde) => {
  const rango = document.createRange();
  rango.setStart(nodo, desde);
  rango.collapse(true);
  document.getSelection().removeAllRanges();
  document.getSelection().addRange(rango);
};

export const revocadas = () => URL.revokeObjectURL.mock.calls.map((llamada) => llamada.arguments[0]);

export const ficheros = (f) => [...f.querySelectorAll(`[data-esc-file-list] [data-img], [data-esc-file-list] ${conMarca('otro-archivo')}`)].map(textoDe);

export const portapapeles = (t, escribirTexto) => {
  Object.defineProperty(navigator, 'clipboard', { value: { writeText: escribirTexto }, configurable: true });
  t.after(() => delete navigator.clipboard);
};
