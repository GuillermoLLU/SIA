import { esfuerzoALaVista, esfuerzosDe, modeloALaVista } from './ayudantes-reglas.js';
import { menuHtml } from './ayudantes-vista.js';
import { HUECO_PX, MARGEN_PX } from './constantes.js';

const pintarMenu = (e) => {
  if (e.abierta) e.menu.innerHTML = menuHtml(e.abierta.dataset.elige, e.meta);
};

const escribirFicha = (ficha, { texto, sinNada }) => {
  ficha.hidden = sinNada;
  ficha.querySelector('b').textContent = texto;
};

export const pintar = (e) => {
  escribirFicha(e.modelo, { texto: modeloALaVista(e.meta), sinNada: !e.meta.model });
  escribirFicha(e.esfuerzo, { texto: esfuerzoALaVista(e.meta), sinNada: !esfuerzosDe(e.meta).length });
  pintarMenu(e);
};

const colocar = ({ casa, menu, abierta }) => {
  const caja = casa.getBoundingClientRect();
  const ficha = abierta.getBoundingClientRect();
  menu.style.bottom = `${Math.round(caja.bottom - ficha.top + HUECO_PX)}px`;
  menu.style.right = `${Math.max(MARGEN_PX, Math.round(caja.right - ficha.right))}px`;
};

export const cerrar = (e) => {
  e.abierta?.classList.remove('active');
  e.abierta = null;
  e.menu.hidden = true;
};

const abrir = (e, ficha) => {
  e.abierta = ficha;
  ficha.classList.add('active');
  pintarMenu(e);
  e.menu.hidden = false;
  colocar(e);
};

export const alPulsarFicha = (e, ficha) => {
  const yaEstaba = e.abierta === ficha;
  cerrar(e);
  if (!yaEstaba) abrir(e, ficha);
};

export const alElegir = (e, evento) => {
  const opcion = evento.target.closest('[data-orden]');
  if (!opcion) return;
  e.mandar(opcion.dataset.orden);
  cerrar(e);
};

export const alPulsarFuera = (e, { target }) => {
  if (!e.menu.contains(target) && !e.abierta?.contains(target)) cerrar(e);
};

export const alEscapar = (e, { key }) => {
  if (key === 'Escape') cerrar(e);
};
