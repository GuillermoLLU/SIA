import { editarEnElBridge } from './ayudantes-bridge.js';
import { cambioDeNota } from './ayudantes-reglas.js';
import { editorHtml } from './ayudantes-vista.js';
import { AVISO, EDITOR, FALTA_LA_NOTA } from './constantes.js';

const elementoDe = (raiz, clave) => [...raiz.querySelectorAll('[data-note-key]')].find((elemento) => elemento.dataset.noteKey === clave);

const ponerEditor = (elemento, html) => {
  const caja = elemento.querySelector('[data-note-fold]');
  if (caja) caja.outerHTML = html;
  else elemento.querySelector('.iss-feed-body').insertAdjacentHTML('beforeend', html);
};

const enfocar = (caja) => {
  caja.closest(EDITOR).scrollIntoView({ block: 'nearest' });
  caja.focus({ preventScroll: true });
  caja.setSelectionRange(caja.value.length, caja.value.length);
};

const abrirEditor = (e, clave) => {
  const nota = e.notaDe(clave);
  e.alAbrir(clave);
  const elemento = elementoDe(e.raiz, clave);
  if (!elemento.querySelector(EDITOR)) ponerEditor(elemento, editorHtml({ issue: e.issueAbierta().id, id: nota.id, texto: nota.text }));
  enfocar(elemento.querySelector(`${EDITOR} textarea`));
};

const mostrarError = (f, texto) => {
  const error = f.querySelector('.iss-edit-err');
  error.textContent = texto;
  error.hidden = false;
};

const guardar = async (e, f) => {
  const boton = f.querySelector('[type=submit]');
  if (boton.disabled) return;
  const texto = f.elements.note.value;
  if (!/\S/.test(texto)) return mostrarError(f, FALTA_LA_NOTA);
  boton.disabled = true;
  try {
    await editarEnElBridge(e.api, f.dataset.issue, f.dataset.nota, cambioDeNota(texto));
  } catch (error) {
    boton.disabled = false;
    return e.avisar(error.message);
  }
  await e.alEditar();
  return e.avisar(AVISO);
};

export const alClicarEditar = (e, evento) => {
  const boton = evento.target.closest('[data-edit-note]');
  if (boton) abrirEditor(e, boton.dataset.editNote);
};

export const alClicarCancelar = (e, evento) => {
  if (evento.target.closest(`${EDITOR} [data-edit-cancel]`)) e.alCancelar();
};

export const alPulsarEscape = (e, evento) => {
  if (evento.key !== 'Escape' || !evento.target.matches(`${EDITOR} textarea`)) return;
  evento.preventDefault();
  evento.stopPropagation();
  e.alCancelar();
};

export const alPulsarIntro = (e, evento) => {
  if (evento.key !== 'Enter' || evento.shiftKey || !evento.target.matches(`${EDITOR} textarea`)) return;
  evento.preventDefault();
  guardar(e, evento.target.closest(EDITOR));
};

export const alGuardar = (e, evento) => {
  const f = evento.target.closest(EDITOR);
  if (!f) return;
  evento.preventDefault();
  guardar(e, f);
};

export const alEscribir = (evento) => {
  const f = evento.target.closest(EDITOR);
  if (f) f.querySelector('.iss-edit-err').hidden = true;
};
