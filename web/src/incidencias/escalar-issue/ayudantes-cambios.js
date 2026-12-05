import { programarGuardado } from './ayudantes-borrador.js';
import { aTexto, ponerTexto, volcarEditor } from './ayudantes-editor.js';
import { camposDe } from '../compartido/ayudantes-ventana.js';
import { contextoDe, editorDe, mostrarError } from './ayudantes-formulario.js';
import { cambiarModo, elegido } from './ayudantes-pasos.js';
import { enlazadoHtml, medidorHtml } from './ayudantes-vista.js';
import { requisitosHtml } from './ayudantes-vista-pasos.js';
import { FORMULARIO } from './constantes.js';

const sincronizarRestaurar = (f) => {
  const marca = f.querySelector('[data-restore-note]');
  const cambiada = f.elements.reason.value !== marca.dataset.original;
  marca.classList.toggle('changed', cambiada);
  marca.disabled = !cambiada;
};

const alElegirCoincidencia = (f, objetivo) => {
  if (objetivo.value === 'other') return;
  f.elements.linkedOther.value = '';
  f.querySelector('[data-esc-linked]').innerHTML = '';
};

const alBuscarTicket = (f, objetivo) => {
  f.querySelector('[name="linked"][value="other"]').checked = objetivo.value.trim() !== '';
  f.querySelector('[data-esc-linked]').innerHTML = enlazadoHtml(objetivo.value);
};

const alElegirDestino = (e, f, objetivo) => {
  const valores = camposDe(f);
  f.querySelector('[data-esc-other]').hidden = valores.dest !== 'other';
  f.querySelector('[data-esc-reqs]').innerHTML = requisitosHtml(valores, contextoDe(e));
  if (objetivo.name === 'dest' && objetivo.value === 'other') f.elements.destOther.focus();
};

const alMarcarMinimo = (f) => {
  f.elements.mins.value = [...f.querySelectorAll('[data-min]:checked')].map((casilla) => casilla.dataset.min).join(',');
};

const alEscribirComentario = (f, objetivo) => {
  f.querySelector('[data-meter="comment"]').outerHTML = medidorHtml(objetivo.value, 'comment');
};

const alEscribirMotivo = (f, editor) => {
  volcarEditor(editor);
  sincronizarRestaurar(f);
  f.querySelector('[data-meter="reason"]').outerHTML = medidorHtml(aTexto(editor), 'reason');
};

const reflejar = (e, f, objetivo) => {
  if (objetivo.name === 'linked') alElegirCoincidencia(f, objetivo);
  if (objetivo.name === 'linkedOther') alBuscarTicket(f, objetivo);
  if (['linked', 'linkedOther'].includes(objetivo.name)) cambiarModo(f, elegido(f) ? 'link' : 'escalate');
  if (['dest', 'destOther'].includes(objetivo.name)) alElegirDestino(e, f, objetivo);
  if (objetivo.matches('[data-min]')) alMarcarMinimo(f);
  if (objetivo.name === 'comment') alEscribirComentario(f, objetivo);
  if (objetivo.matches('[data-ed="reason"]')) alEscribirMotivo(f, objetivo);
};

export const alEscribir = (e, evento) => {
  const f = evento.target.closest(FORMULARIO);
  if (!f || evento.target.matches('[data-esc-files]')) return;
  reflejar(e, f, evento.target);
  mostrarError(f, null);
  programarGuardado(e, f);
};

export const restaurarMotivo = (f) => {
  const editor = editorDe(f);
  ponerTexto(editor, f.querySelector('[data-restore-note]').dataset.original);
  editor.dispatchEvent(new Event('input', { bubbles: true }));
  editor.focus();
};
