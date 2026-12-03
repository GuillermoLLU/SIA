import { onEscape } from '../../ui/dialog.js';
import { pressStartedIn } from '../../ui/dom.js';
import { ajustarNotas } from './ayudantes-ajustar.js';
import { anotarEnElBridge, verEnElBridge } from './ayudantes-bridge.js';
import { recientesDe } from './ayudantes-notas.js';
import { avisoDeLlamada, faltaParaGuardar, notaDeLlamada } from './ayudantes-reglas.js';
import { recientesHtml } from './ayudantes-vista-notas.js';
import { ventanaHtml } from './ayudantes-vista.js';
import { BUSCADOR, NO_SE_GUARDO } from './constantes.js';

export const cerrarVentana = (l) => {
  l.alEscape?.();
  l.ventana?.remove();
  Object.assign(l, { ventana: null, alEscape: null });
};

const repintarNotas = (l) => {
  const lista = l.ventana.querySelector('[data-incoming-recent]');
  lista.innerHTML = recientesHtml(l.recientes, l.abiertas, new Date());
  ajustarNotas(lista);
};

const alternar = (l, clave) => {
  if (l.abiertas.has(clave)) l.abiertas.delete(clave);
  else l.abiertas.add(clave);
  repintarNotas(l);
};

const alClicarEnLaVentana = (l, evento, empezoDentro) => {
  if (evento.target === evento.currentTarget && !empezoDentro()) return cerrarVentana(l);
  if (evento.target.closest('[data-incoming-cancel]')) return cerrarVentana(l);
  const pliegue = evento.target.closest('[data-note-fold]');
  if (pliegue) alternar(l, pliegue.closest('[data-note-key]').dataset.noteKey);
};

const alPulsarEnLaVentana = (evento) => {
  if (!evento.target.matches('[data-note-fold]') || (evento.key !== 'Enter' && evento.key !== ' ')) return;
  evento.preventDefault();
  evento.target.click();
};

const mostrarError = (f, texto) => {
  const error = f.querySelector('.iss-act-err');
  error.textContent = texto;
  error.hidden = false;
};

const fallido = (l, f, boton, error) => {
  if (!f.isConnected) return l.avisar(`${NO_SE_GUARDO}${error.message}`);
  boton.disabled = false;
  return mostrarError(f, error.message);
};

const limpiarBuscador = (l) => {
  const buscador = l.raiz.querySelector(BUSCADOR);
  if (buscador) buscador.value = '';
  l.resultados = [];
};

const guardar = async (l, f, campos) => {
  const { id } = l;
  const boton = f.querySelector('[type=submit]');
  boton.disabled = true;
  try {
    await anotarEnElBridge(l.api, id, notaDeLlamada(campos));
  } catch (error) {
    return fallido(l, f, boton, error);
  }
  if (f.isConnected) cerrarVentana(l);
  limpiarBuscador(l);
  return l.avisar(avisoDeLlamada(id));
};

const alGuardar = (l, evento) => {
  evento.preventDefault();
  const f = evento.target;
  const campos = Object.fromEntries(new FormData(f));
  const falta = faltaParaGuardar(campos);
  return falta ? mostrarError(f, falta) : guardar(l, f, campos);
};

const cablear = (l, ventana) => {
  const empezoDentro = pressStartedIn(ventana, (t) => Boolean(t.closest('.inc-form')));
  ventana.addEventListener('click', (evento) => alClicarEnLaVentana(l, evento, empezoDentro));
  ventana.addEventListener('keydown', alPulsarEnLaVentana);
  ventana.addEventListener('input', () => { ventana.querySelector('.iss-act-err').hidden = true; });
  ventana.addEventListener('submit', (evento) => alGuardar(l, evento));
};

const pintarVentana = (l, { issue, timeline }) => {
  const { recientes, total } = recientesDe(issue, timeline);
  const cuerpo = l.raiz.ownerDocument.body;
  cuerpo.insertAdjacentHTML('beforeend', ventanaHtml({ issue, recientes, total, ahora: new Date() }));
  const ventana = cuerpo.lastElementChild;
  Object.assign(l, { ventana, id: issue.id, recientes, abiertas: new Set() });
  cablear(l, ventana);
  ajustarNotas(ventana);
  ventana.querySelector('#inc-f-phone').focus();
  l.alEscape = onEscape(() => cerrarVentana(l));
};

export const abrirIssue = async (l, id) => {
  if (l.abriendo) return;
  l.abriendo = true;
  const vista = await verEnElBridge(l.api, id).catch((error) => { l.avisar(error.message); });
  l.abriendo = false;
  if (vista && !l.suelta) pintarVentana(l, vista);
};
