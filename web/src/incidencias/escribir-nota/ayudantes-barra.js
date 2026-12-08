import { anotarEnElBridge } from '../compartido/ayudantes-bridge.js';
import { avisoDe, nombreDeEtiqueta, notaNueva } from './ayudantes-reglas.js';
import { elegidaHtml } from './ayudantes-vista.js';
import { BARRA, BOTONES_DE_MENU, CRECE_HASTA_PX, DE_LOS_MENUS, FALTA_LA_NOTA, MENUS } from './constantes.js';

const cerrarMenus = (f) => {
  const menus = [...f.querySelectorAll(MENUS)];
  const habiaUno = menus.some((menu) => !menu.hidden);
  menus.forEach((menu) => { menu.hidden = true; });
  f.querySelectorAll(BOTONES_DE_MENU).forEach((boton) => boton.setAttribute('aria-expanded', 'false'));
  return habiaUno;
};

const alternarMenu = (f, menu, boton) => {
  const abrir = menu.hidden;
  cerrarMenus(f);
  menu.hidden = !abrir;
  boton.setAttribute('aria-expanded', String(abrir));
};

const elegirVisibilidad = (f, visibilidad) => {
  f.dataset.visibility = visibilidad;
  f.classList.toggle('is-public', visibilidad === 'public');
  f.querySelector('[data-vis-pick]').innerHTML = elegidaHtml(visibilidad);
  f.querySelectorAll('[data-set-vis]').forEach((opcion) => opcion.setAttribute('aria-checked', String(opcion.dataset.setVis === visibilidad)));
  f.querySelector('[data-public-hint]').hidden = visibilidad !== 'public';
};

const elegirEtiqueta = (f, codigo) => {
  f.dataset.tag = codigo;
  const ficha = f.querySelector('[data-tag-chip]');
  ficha.hidden = !codigo;
  ficha.querySelector('[data-tag-name]').textContent = codigo ? nombreDeEtiqueta(codigo) : '';
  f.querySelectorAll('[data-set-tag]').forEach((opcion) => opcion.setAttribute('aria-checked', String(opcion.dataset.setTag === codigo)));
};

const crecer = (caja) => {
  caja.style.height = 'auto';
  caja.style.height = `${Math.min(caja.scrollHeight, CRECE_HASTA_PX)}px`;
};

const mostrarError = (f, texto) => {
  const error = f.querySelector('.nt-err');
  error.textContent = texto;
  error.hidden = false;
};

const vaciar = (f) => {
  f.elements.note.value = '';
  crecer(f.elements.note);
  elegirVisibilidad(f, 'internal');
  elegirEtiqueta(f, '');
};

const enviar = async (e, f) => {
  const boton = f.querySelector('[type=submit]');
  if (boton.disabled) return;
  const texto = f.elements.note.value;
  if (!/\S/.test(texto)) return mostrarError(f, FALTA_LA_NOTA);
  boton.disabled = true;
  let anotada;
  try {
    anotada = await anotarEnElBridge(e.api, f.dataset.issue, notaNueva({ texto, visibilidad: f.dataset.visibility, etiqueta: f.dataset.tag }));
  } catch (error) {
    boton.disabled = false;
    return e.avisar(error.message);
  }
  vaciar(f);
  boton.disabled = false;
  // si ha pasado a En curso en Remedy, la issue ha cambiado: se relee entera; si no, basta con la conversación
  await (anotada.started ? e.alEmpezar(f.dataset.issue) : e.alAnotar());
  return e.avisar(avisoDe(anotada));
};

const volver = (f) => {
  cerrarMenus(f);
  f.elements.note.focus();
};

export const alClicarFuera = (e, evento) => {
  const f = e.raiz.querySelector(BARRA);
  if (f && !evento.target.closest(DE_LOS_MENUS)) cerrarMenus(f);
};

export const alClicarEnLaBarra = (evento) => {
  const f = evento.target.closest(BARRA);
  if (!f || (evento.detail > 1 && evento.target.closest(BOTONES_DE_MENU))) return;
  const t = evento.target;
  if (t.closest('[data-vis-pick]')) return alternarMenu(f, f.querySelector('[data-vis-menu]'), t.closest('[data-vis-pick]'));
  if (t.closest('[data-tag-pick]')) return alternarMenu(f, f.querySelector('[data-tag-menu]'), t.closest('[data-tag-pick]'));
  const visibilidad = t.closest('[data-set-vis]');
  if (visibilidad) {
    elegirVisibilidad(f, visibilidad.dataset.setVis);
    return volver(f);
  }
  const etiqueta = t.closest('[data-set-tag]');
  if (etiqueta) {
    elegirEtiqueta(f, etiqueta.dataset.setTag);
    return volver(f);
  }
  if (!t.closest('[data-tag-clear]')) return;
  elegirEtiqueta(f, '');
  volver(f);
};

export const alPulsarEscape = (evento) => {
  const f = evento.target.closest(BARRA);
  if (evento.key !== 'Escape' || !f || !cerrarMenus(f)) return;
  evento.preventDefault();
  evento.stopPropagation();
};

export const alPulsarIntro = (e, evento) => {
  if (evento.key !== 'Enter' || evento.shiftKey || !evento.target.matches(`${BARRA} textarea`)) return;
  evento.preventDefault();
  enviar(e, evento.target.closest(BARRA));
};

export const alEscribir = (evento) => {
  const f = evento.target.closest(BARRA);
  if (!f) return;
  crecer(f.elements.note);
  f.querySelector('.nt-err').hidden = true;
};

export const alEnviar = (e, evento) => {
  const f = evento.target.closest(BARRA);
  if (!f) return;
  evento.preventDefault();
  enviar(e, f);
};
