import { onEscape } from '../../ui/dialog.js';
import { pressStartedIn } from '../../ui/dom.js';
import { closePickers, openPicker, pickClick } from '../../ui/picker.js';
import { ajustarNotas } from './ayudantes-ajustar.js';
import { anotarEnElBridge } from '../compartido/ayudantes-bridge.js';
import { camposDe, mostrarError } from '../compartido/ayudantes-ventana.js';
import { verEnElBridge } from './ayudantes-bridge.js';
import { recientesDe } from './ayudantes-notas.js';
import { avisoAlGuardar, faltaParaGuardar, loQueFalta, notaDeLlamada } from './ayudantes-reglas.js';
import { notaAbiertaHtml, notaPlegadaHtml } from './ayudantes-vista-notas.js';
import { ventanaHtml } from './ayudantes-vista.js';
import { BUSCADOR, NO_SE_GUARDO } from './constantes.js';

const cerrarVentana = (l) => {
  l.alEscape?.();
  l.ventana?.remove();
  Object.assign(l, { ventana: null, alEscape: null });
};

const alternar = (l, elemento) => {
  const nota = l.recientes.find(({ key }) => key === elemento.dataset.noteKey);
  elemento.outerHTML = elemento.classList.contains('open') ? notaPlegadaHtml(nota, new Date()) : notaAbiertaHtml(nota, new Date());
  ajustarNotas(l.ventana);
};

const alClicarEnLaVentana = (l, evento, empezoDentro) => {
  if (evento.target === evento.currentTarget && !empezoDentro()) return cerrarVentana(l);
  if (pickClick(evento.currentTarget, evento.target)) return undefined;
  if (evento.target.closest('[data-incoming-cancel]')) return cerrarVentana(l);
  if (evento.target.closest('[data-marca="reclamar-en-la-llamada"]')) return l.alReclamar(l.issue);
  const pliegue = evento.target.closest('[data-note-fold]');
  if (pliegue && evento.detail < 2) alternar(l, pliegue.closest('[data-note-key]'));
};

const alPulsarEnLaVentana = (evento) => {
  if (!evento.target.matches('[data-note-fold]') || (evento.key !== 'Enter' && evento.key !== ' ')) return;
  evento.preventDefault();
  evento.target.click();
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
  return l.avisar(avisoAlGuardar(id, l.prioridad, campos.priority));
};

const alGuardar = (l, evento) => {
  evento.preventDefault();
  const f = evento.target;
  const campos = camposDe(f);
  const falta = faltaParaGuardar(campos);
  return falta ? mostrarError(f, falta) : guardar(l, f, campos);
};

const marcarLaCriticidad = (l, ventana, { target }) => {
  if (target.name !== 'priority') return;
  const cambiada = target.value !== l.prioridad;
  ventana.querySelector('.inc-sev').className = `k-sev inc-sev ${target.value}${cambiada ? ' cambiada' : ''}`;
  ventana.querySelector('[data-marca="criticidad-cambiada"]').hidden = !cambiada;
  ventana.querySelector('[data-marca="cambios-sin-guardar"]').hidden = !cambiada;
};

const decirLoQueFalta = (ventana) => {
  const falta = loQueFalta(camposDe(ventana.querySelector('[data-incoming-form]')));
  ventana.querySelector('[data-marca="falta-para-guardar"]').textContent = falta;
  ventana.querySelector('[type=submit]').disabled = Boolean(falta);
};

const cablear = (l, ventana) => {
  const empezoDentro = pressStartedIn(ventana, (t) => Boolean(t.closest('.inc-form')));
  ventana.addEventListener('click', (evento) => alClicarEnLaVentana(l, evento, empezoDentro));
  ventana.addEventListener('keydown', alPulsarEnLaVentana);
  ventana.addEventListener('input', () => { ventana.querySelector('.iss-act-err').hidden = true; });
  ventana.addEventListener('input', () => decirLoQueFalta(ventana));
  ventana.addEventListener('input', (evento) => marcarLaCriticidad(l, ventana, evento));
  ventana.addEventListener('submit', (evento) => alGuardar(l, evento));
};

const pintarVentana = (l, { issue, timeline }) => {
  const { recientes, total } = recientesDe(issue, timeline);
  const cuerpo = l.raiz.ownerDocument.body;
  cuerpo.insertAdjacentHTML('beforeend', ventanaHtml({ issue, recientes, total, ahora: new Date() }));
  const ventana = cuerpo.lastElementChild;
  Object.assign(l, { ventana, issue, id: issue.id, prioridad: issue.priority, recientes });
  cablear(l, ventana);
  ajustarNotas(ventana);
  ventana.querySelector('#inc-f-phone').focus();
  l.alEscape = onEscape(() => (openPicker(ventana) ? closePickers(ventana) : cerrarVentana(l)));
};

export const abrirIssue = async (l, id) => {
  if (l.abriendo) return;
  l.abriendo = true;
  const vista = await verEnElBridge(l.api, id).catch((error) => { l.avisar(error.message); });
  l.abriendo = false;
  if (vista) pintarVentana(l, vista);
};
