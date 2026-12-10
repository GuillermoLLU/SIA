import { montarGestionDeReglas } from '../gestionar-reglas.js';
import { createApi } from '../../../ui/api.js';
import { createDialogs } from '../../../ui/dialog.js';
import { asentar, conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { redFalsa } from '../../../ui/pruebas/ayudantes-red.js';
import { API_BASE, CARGA, HTML } from './constantes.js';

export const montar = async (t, rutas = {}) => {
  conDom(t, HTML);
  const llamadas = redFalsa(t, { ...CARGA, ...rutas });
  const avisos = [];
  const cambios = [];
  const host = document.querySelector(conMarca('priorizacion'));
  const vista = montarGestionDeReglas(host, {
    api: createApi(API_BASE, () => ({})),
    dialogos: createDialogs(document.querySelector(conMarca('dialogo'))),
    avisar: (texto) => avisos.push(texto),
    alCambiar: () => cambios.push(true),
  });
  await vista.mostrar();
  return { host, vista, llamadas, avisos, cambios };
};

const textos = (host, selector) => [...host.querySelectorAll(selector)].map((elemento) => elemento.textContent.replace(/\s+/g, ' ').trim());

export const enLaRegla = (host) => textos(host, '[data-chosen] [data-chip]');

export const libres = (host) => textos(host, '[data-free] [data-chip]');

export const pulsar = async (elemento, detail = 0) => {
  elemento.dispatchEvent(new window.MouseEvent('click', { bubbles: true, detail }));
  await asentar();
};

export const ficha = (host, id) => host.querySelector(`[data-chip="${id}"]`);

export const nombre = (host, valor) => {
  const campo = host.querySelector('[data-name]');
  campo.value = valor;
  campo.dispatchEvent(new window.Event('input', { bubbles: true }));
};

export const conCajas = (host) => host.querySelectorAll('[data-chosen] [data-chip]').forEach((elemento, i) => {
  elemento.getBoundingClientRect = () => ({ top: i * 40, height: 30 });
});

export const arrastre = (tipo, objetivo, { y = 0, datos = new window.DataTransfer() } = {}) => {
  const evento = new window.Event(tipo, { bubbles: true, cancelable: true });
  Object.defineProperties(evento, { dataTransfer: { value: datos }, clientY: { value: y } });
  objetivo.dispatchEvent(evento);
  return evento;
};

export const apagados = (host) => ['[data-discard]', '[data-save]'].map((selector) => host.querySelector(selector).disabled);

export const reglas = (host) => textos(host, conMarca('regla'));

export const elegida = (host) => host.querySelector(`${conMarca('regla')}.on`);

export const motivo = (host) => host.querySelector(conMarca('motivo')).textContent;

export const hijos = (lista) => [...lista.children].map((hijo) => hijo.dataset.chip ?? hijo.dataset.marca);

export const marcados = (host, selector, clase) => [...host.querySelectorAll(selector)].filter((elemento) => elemento.classList.contains(clase));

export const llamadasA = (llamadas, clave) => llamadas.filter((llamada) => llamada.clave === clave).map((llamada) => llamada.cuerpo);
