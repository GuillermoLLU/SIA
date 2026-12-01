import { montarGestionPersonas } from '../gestionar-personas.js';
import { createApi } from '../../../ui/api.js';
import { createDialogs } from '../../../ui/dialog.js';
import { asentar, conDom } from '../../compartido/pruebas/ayudantes-dom.js';
import { redFalsa } from '../../compartido/pruebas/ayudantes-red.js';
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

export const elegir = async (raiz, nombre, valor) => {
  raiz.querySelector(`input[name="${nombre}"]`).closest('[data-pick]').querySelector(`[data-pick-opt="${valor}"]`).click();
  await asentar();
};

export const escribirEn = (campo, valor) => {
  campo.value = valor;
  campo.dispatchEvent(new window.Event('input', { bubbles: true }));
};

export const textoDe = (elemento) => elemento.textContent.replace(/\s+/g, ' ').trim();

export const filas = (raiz) => [...raiz.querySelectorAll('.pp-row:not(.hd)')].map(textoDe);

export const llamadasA = (llamadas, clave) => llamadas.filter((llamada) => llamada.clave === clave);

export const conPortapapeles = (t, escribir) => {
  Object.defineProperty(navigator, 'clipboard', { value: { writeText: escribir }, configurable: true });
  t.after(() => delete navigator.clipboard);
};
