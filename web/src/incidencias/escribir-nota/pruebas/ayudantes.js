import { createApi } from '../../../ui/api.js';
import { conDom, tecla } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { redFalsa } from '../../../ui/pruebas/ayudantes-red.js';
import { crearEscritura } from '../escribir-nota.js';
import { API_BASE, HTML, ID, RUTAS } from './constantes.js';

export const montar = (t, { rutas = {}, issue = { id: ID, priority: 'MEDIUM' } } = {}) => {
  conDom(t, HTML);
  const llamadas = redFalsa(t, { ...RUTAS, ...rutas });
  const raiz = document.querySelector(conMarca('mesa'));
  const sucesos = [];
  const escritura = crearEscritura(raiz, { api: createApi(API_BASE, () => ({})), avisar: (texto) => sucesos.push(['aviso', texto]), alAnotar: async () => { sucesos.push(['anotada']); }, alEmpezar: async (id) => { sucesos.push(['empezada', id]); } });
  raiz.querySelector('[data-wpanel="notes"]').innerHTML = escritura.barraHtml(issue);
  return {
    raiz,
    llamadas,
    sucesos,
    barra: () => raiz.querySelector('[data-note-form]'),
    nota: () => raiz.querySelector(conMarca('la-nota')),
    enviar: () => raiz.querySelector(conMarca('enviar-la-nota')),
  };
};

export const escribir = (m, texto) => {
  m.nota().value = texto;
  m.nota().dispatchEvent(new window.Event('input', { bubbles: true }));
};

export const clicar = (elemento, detail = 0) => elemento.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true, detail }));

export const intro = (elemento, shiftKey = false) => {
  const evento = new window.KeyboardEvent('keydown', { key: 'Enter', shiftKey, bubbles: true, cancelable: true });
  elemento.dispatchEvent(evento);
  return evento;
};

export const escape = (elemento) => tecla(elemento, 'Escape');

export const mandar = (formulario) => {
  const evento = new window.Event('submit', { bubbles: true, cancelable: true });
  formulario.dispatchEvent(evento);
  return evento;
};

export const error = (m) => {
  const caja = m.raiz.querySelector(conMarca('error-de-la-nota'));
  return caja.hidden ? null : caja.textContent;
};

export const menus = (m) => [m.barra().querySelector('[data-vis-menu]').hidden, m.barra().querySelector('[data-tag-menu]').hidden];

export const altura = (caja, alto) => Object.defineProperty(caja, 'scrollHeight', { value: alto, configurable: true });
