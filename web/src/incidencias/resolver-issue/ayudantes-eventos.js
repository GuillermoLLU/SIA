import { programarGuardado } from './ayudantes-borrador.js';
import { aTexto, volcarEditor } from './ayudantes-editor.js';
import { mostrarError } from './ayudantes-formulario.js';
import { anadirImagenes, campoDelPaso, hayFicheros, pintarExtras, pintarImagenes, zonaDeSoltar } from './ayudantes-imagenes.js';
import { herramientasDelInforme } from './ayudantes-informe.js';
import { sincronizarRestaurar } from './ayudantes-nota.js';
import { medidorHtml } from './ayudantes-vista.js';
import { FORMULARIO } from './constantes.js';

export const alPulsarEnElFormulario = (acciones, evento) => {
  const f = evento.target.closest(FORMULARIO);
  if (!f || evento.detail > 1) return;
  const [selector, accion] = acciones.find(([cual]) => evento.target.closest(cual)) ?? [];
  if (accion) accion(f, evento.target.closest(selector));
};

const alEscribirEnUnEditor = (r, f, editor) => {
  volcarEditor(editor);
  if (editor.dataset.ed === 'note') sincronizarRestaurar(f);
  else pintarImagenes(r, f);
  editor.closest('.iss-field').querySelector('[data-meter]').outerHTML = medidorHtml(aTexto(editor), editor.dataset.ed);
};

export const alEscribir = (r, evento) => {
  const f = evento.target.closest(FORMULARIO);
  if (!f || evento.target.matches('[data-file]')) return;
  if (evento.target.matches('.rv-ed')) alEscribirEnUnEditor(r, f, evento.target);
  const informe = evento.target.closest('[data-rep-text]');
  if (informe) return herramientasDelInforme(f, informe.innerHTML !== r.informeOriginal);
  mostrarError(f, null);
  programarGuardado(r, f);
};

export const alEnfocar = (r, evento) => {
  if (evento.target.matches(`${FORMULARIO} .rv-ed`)) r.ultimoCampo = evento.target;
};

const anadirExtras = (r, f, entrada) => {
  r.extras = [...r.extras, ...entrada.files];
  pintarExtras(r, f);
};

export const alElegirFicheros = (r, evento) => {
  const f = evento.target.closest(FORMULARIO);
  if (!f || !evento.target.files?.length) return;
  if (evento.target.matches('[data-extra]')) anadirExtras(r, f, evento.target);
  else anadirImagenes(r, f, evento.target.files, evento.target.dataset.for);
  evento.target.value = '';
};

export const alPegar = (r, evento) => {
  const f = evento.target.closest(FORMULARIO);
  const imagenes = [...evento.clipboardData.files].filter((fichero) => fichero.type.startsWith('image/'));
  if (!f || !imagenes.length) return;
  evento.preventDefault();
  anadirImagenes(r, f, imagenes, evento.target.closest('.rv-ed')?.dataset.ed);
};

export const alPasarFicheros = (evento) => {
  const zona = hayFicheros(evento) && zonaDeSoltar(evento);
  if (!zona) return;
  evento.preventDefault();
  evento.dataTransfer.dropEffect = 'copy';
  zona.classList.add('over');
};

export const alSalirConFicheros = (evento) => {
  const zona = zonaDeSoltar(evento);
  if (zona && !zona.contains(evento.relatedTarget)) zona.classList.remove('over');
};

export const alSoltarFicheros = (r, evento) => {
  const zona = hayFicheros(evento) && zonaDeSoltar(evento);
  if (!zona) return;
  evento.preventDefault();
  zona.classList.remove('over');
  anadirImagenes(r, zona, evento.dataTransfer.files, campoDelPaso(zona));
};

export const ignorarSoltar = (r, evento) => {
  if (!hayFicheros(evento) || (r.raiz.contains(evento.target) && zonaDeSoltar(evento))) return;
  evento.preventDefault();
  evento.dataTransfer.dropEffect = 'none';
};
