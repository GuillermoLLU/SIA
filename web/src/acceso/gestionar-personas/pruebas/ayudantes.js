import { montarGestionPersonas } from '../gestionar-personas.js';
import { createApi } from '../../../ui/api.js';
import { createDialogs } from '../../../ui/dialog.js';
import { filasDeLista } from '../ayudantes-equipo.js';
import { asentar, conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { redFalsa } from '../../../ui/pruebas/ayudantes-red.js';
import { API_BASE, CARGA, HTML, YO } from './constantes.js';

const rolesDePrueba = (roles) => (host, dependencias) => {
  roles.montajes.push({ host, dependencias });
  return {
    open: () => { roles.abiertas += 1; },
    paint: () => { roles.repintadas += 1; },
    close: () => { roles.cerradas += 1; },
  };
};

export const montar = async (t, { rutas = {}, metricas = false } = {}) => {
  conDom(t, HTML, { movimiento: 'reduce' });
  const llamadas = redFalsa(t, { ...CARGA, ...rutas });
  const avisos = [];
  const pantallas = [];
  const abiertasDeMetricas = [];
  const roles = { montajes: [], abiertas: 0, repintadas: 0, cerradas: 0 };
  const raiz = document.getElementById('equipo');
  const vista = montarGestionPersonas(raiz, {
    api: createApi(API_BASE, () => ({})),
    me: YO,
    toast: (texto) => avisos.push(texto),
    dialogs: createDialogs(document.getElementById('dialogo')),
    onMetrics: metricas ? () => abiertasDeMetricas.push(true) : undefined,
    onScreen: (sub) => pantallas.push(sub),
    montarRoles: rolesDePrueba(roles),
  });
  await vista.refresh();
  await asentar();
  return { raiz, vista, llamadas, avisos, pantallas, roles, abiertasDeMetricas, ficha: () => raiz.querySelector('[data-person-screen]') };
};

export const pulsar = async (elemento) => {
  elemento.click();
  await asentar();
};

export const elegir = async (raiz, marca, valor) => {
  raiz.querySelector(`${conMarca(marca)} [data-pick-opt="${valor}"]`).click();
  await asentar();
};

export const elegido = (raiz, marca) => raiz.querySelector(`${conMarca(marca)} [data-pick-opt][aria-selected="true"]`)?.dataset.pickOpt ?? '';

export const escribirEn = (campo, valor) => {
  campo.value = valor;
  campo.dispatchEvent(new window.Event('input', { bubbles: true }));
};

export const textoDe = (elemento) => elemento.textContent.replace(/\s+/g, ' ').trim();

export const filas = (raiz) => [...raiz.querySelectorAll('[data-marca="fila-de-persona"]')].map(textoDe);

export const llamadasA = (llamadas, clave) => llamadas.filter((llamada) => llamada.clave === clave);

export const conPortapapeles = (t, escribir) => {
  Object.defineProperty(navigator, 'clipboard', { value: { writeText: escribir }, configurable: true });
  t.after(() => delete navigator.clipboard);
};

export const encendidas = (ficha, atributo) => [...ficha.querySelectorAll(`[${atributo}]`)].filter((caja) => caja.getAttribute('aria-pressed') === 'true').map((caja) => caja.getAttribute(atributo));

export const abrirFichaDe = async (t, id, opciones) => {
  const montaje = await montar(t, opciones);
  await pulsar(montaje.raiz.querySelector(`[data-marca="fila-de-persona"][data-id="${id}"]`));
  return montaje;
};

export const abrirAlta = async (t, opciones) => {
  t.mock.method(crypto, 'getRandomValues', (lista) => lista.map(() => 0));
  const montaje = await montar(t, opciones);
  await pulsar(montaje.raiz.querySelector('[data-act="new"]'));
  return montaje;
};

export const rellenar = (ficha, nombre, email) => {
  escribirEn(ficha.querySelector('[data-new="name"]'), nombre);
  escribirEn(ficha.querySelector('[data-new="email"]'), email);
};

export const textosSueltos = (ficha, selector) => [...ficha.querySelector(selector).childNodes].filter((nodo) => nodo.nodeType === 3 && nodo.textContent.trim());

export const idsDeFilas = (raiz) => [...raiz.querySelectorAll('[data-marca="fila-de-persona"]')].map((fila) => fila.dataset.id);

export const personaDePrueba = (cambios) => ({ id: 'u1', name: 'Ana López', email: 'ana@x.com', active: true, role_id: 'r1', views: ['issues'], rule_id: null, knowledge: [{ groups: [{ id: 'g1' }] }, { groups: [{ id: 'g2' }] }], ...cambios });

export const idsDeLista = (gente, filtro, consulta) => filasDeLista(gente, filtro, consulta).map((persona) => persona.id);

export const respuestaDelBridge = (error, correcta) => () => (error ? { status: 400, body: { error } } : { status: 200, body: correcta });

export const primeroYDespues = (primera, despues) => {
  const respuestas = [primera];
  return () => respuestas.shift() ?? despues;
};
