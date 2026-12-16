import { createApi } from '../../../ui/api.js';
import { asentar, conDom, tecla } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { redFalsa } from '../../../ui/pruebas/ayudantes-red.js';
import { crearAtenderLlamada } from '../atender-llamada.js';
import { API_BASE, HTML, ID, RUTAS } from './constantes.js';

export const montar = (t, { rutas = {} } = {}) => {
  const ventana = conDom(t, HTML);
  const formData = globalThis.FormData;
  globalThis.FormData = ventana.FormData;
  t.after(() => { globalThis.FormData = formData; });
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const llamadas = redFalsa(t, { ...RUTAS, ...rutas });
  const raiz = document.querySelector(conMarca('mesa'));
  const avisos = [];
  const reclamadas = [];
  const atencion = crearAtenderLlamada(raiz, { api: createApi(API_BASE, () => ({})), avisar: (texto) => avisos.push(texto), alReclamar: (issue) => reclamadas.push(issue.id) });
  raiz.insertAdjacentHTML('beforeend', atencion.tarjeta);
  return {
    raiz,
    atencion,
    llamadas,
    avisos,
    reclamadas,
    buscador: () => raiz.querySelector('[data-incoming-q]'),
    lista: () => raiz.querySelector('[data-incoming-hits]'),
    ventana: () => document.querySelector('[data-incoming-modal]'),
  };
};

export const buscar = (m, texto) => {
  m.buscador().value = texto;
  m.buscador().dispatchEvent(new window.Event('input', { bubbles: true }));
};

export const pulsarTecla = (m, key) => tecla(m.buscador(), key);

export const clicar = (elemento, detail = 0) => elemento.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true, detail }));

export const rellenar = (ventana, marca, valor) => {
  const campo = ventana.querySelector(conMarca(marca));
  campo.value = valor;
  campo.dispatchEvent(new window.Event('input', { bubbles: true }));
};

export const guardar = (ventana) => {
  const evento = new window.Event('submit', { bubbles: true, cancelable: true });
  ventana.querySelector('[data-incoming-form]').dispatchEvent(evento);
  return evento;
};

export const error = (ventana) => {
  const caja = ventana.querySelector(conMarca('error-de-la-llamada-del-centro'));
  return caja.hidden ? null : caja.textContent;
};

export const resultadoAbierto = (m) => m.lista().querySelector(`[data-incoming-open="${ID}"]`);

export const abrirLaVentana = async (t, m) => {
  buscar(m, '2768');
  t.mock.timers.tick(180);
  await asentar();
  clicar(resultadoAbierto(m));
  await asentar();
  return m.ventana();
};

export const medir = (caja, { visible, entera }) => {
  const primera = caja.querySelector(conMarca('primera-frase'));
  Object.defineProperty(primera, 'clientWidth', { value: visible });
  Object.defineProperty(primera, 'scrollWidth', { value: entera });
};

export const elegirCriticidad = (ventana, valor) => {
  clicar(ventana.querySelector('[data-pick-btn]'));
  clicar(ventana.querySelector(`[data-pick-opt="${valor}"]`));
};

export const criticidad = (ventana) => {
  const caja = ventana.querySelector('[data-pick]').parentElement.parentElement;
  return [caja.className, ventana.querySelector(conMarca('criticidad-cambiada')).hidden, ventana.querySelector(conMarca('cambios-sin-guardar')).hidden, ventana.querySelector('[data-pick-label]').textContent];
};
