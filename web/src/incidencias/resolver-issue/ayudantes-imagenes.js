import { adjuntarImagen, quitarImagen, verImagen } from './ayudantes-bridge.js';
import { enCola, guardarYa } from './ayudantes-borrador.js';
import { ponerFicha, quitarFichas } from './ayudantes-editor.js';
import { marcarElBorrador, mostrarError } from './ayudantes-formulario.js';
import { imagenesDelTexto, localCorta } from './ayudantes-reglas.js';
import { muelleHtml } from './ayudantes-vista-imagenes.js';
import { extrasHtml } from './ayudantes-vista-informe.js';
import { DEMASIADAS, FORMULARIO, MAX_FICHERO, MAX_IMAGENES, MUY_GRANDE, SOLO_IMAGENES } from './constantes.js';

export const hayFicheros = (evento) => [...evento.dataTransfer.types].includes('Files');

export const pintarImagenes = (r, f) => f.querySelectorAll('[data-images]').forEach((caja) => {
  const campo = caja.dataset.for;
  caja.outerHTML = muelleHtml(campo ? imagenesDelTexto(r.imagenes, f.elements[campo].value) : r.imagenes, campo, r.imagenes.length);
});

const editorDelPaso = (f) => f.querySelector(`[data-rstep="${f.dataset.step}"] .rv-ed`);

const ultimoVale = (r, f) => f.contains(r.ultimoCampo) && !r.ultimoCampo.closest('[hidden]');

const campoDestino = (r, f, campo) => {
  if (campo) return f.querySelector(`[data-ed="${campo}"]`);
  return ultimoVale(r, f) ? r.ultimoCampo : editorDelPaso(f);
};

const ponerEtiqueta = (r, f, n, campo) => {
  const editor = campoDestino(r, f, campo);
  if (!editor) return;
  ponerFicha(editor, n);
  editor.focus();
};

const deBase64 = (fichero) => new Promise((ok, ko) => {
  const lector = new FileReader();
  lector.onload = () => ok(lector.result.split(',')[1]);
  lector.onerror = () => ko(lector.error);
  lector.readAsDataURL(fichero);
});

const subida = (r, id, fichero) => deBase64(fichero).then((data) => adjuntarImagen(r.api, id, { name: fichero.name, type: fichero.type, data }));

const ponerLaSubida = (r, f, fichero, campo, { at, image }) => {
  r.imagenes = [...r.imagenes, { ...image, url: URL.createObjectURL(fichero) }];
  marcarElBorrador(f, `Borrador guardado ${localCorta(at)}`);
  ponerEtiqueta(r, f, image.n, campo);
  pintarImagenes(r, f);
};

const subirImagen = (r, f, fichero, campo) => {
  const id = r.abierta;
  return subida(r, id, fichero).then((guardada) => {
    if (r.abierta === id) ponerLaSubida(r, f, fichero, campo, guardada);
  }, (error) => mostrarError(f, `No se ha podido guardar «${fichero.name}»: ${error.message}`));
};

const problemaDe = (r, imagenes) => {
  if (!imagenes.length || imagenes.some((imagen) => !imagen.type.startsWith('image/'))) return SOLO_IMAGENES;
  if (r.imagenes.length + imagenes.length > MAX_IMAGENES) return DEMASIADAS;
  return imagenes.some((imagen) => imagen.size > MAX_FICHERO) ? MUY_GRANDE : null;
};

export const anadirImagenes = (r, f, ficheros, campo) => {
  const imagenes = [...ficheros];
  const problema = problemaDe(r, imagenes);
  mostrarError(f, problema);
  if (!problema) imagenes.forEach((imagen) => enCola(r, () => subirImagen(r, f, imagen, campo)));
};

export const quitarLaImagen = (r, f, n) => {
  const id = r.abierta;
  r.imagenes = r.imagenes.filter((imagen) => imagen.n !== n);
  f.querySelectorAll('.rv-ed').forEach((editor) => quitarFichas(editor, n));
  pintarImagenes(r, f);
  guardarYa(r, f);
  enCola(r, () => quitarImagen(r.api, id, n).catch((error) => mostrarError(f, `No se ha podido quitar la imagen: ${error.message}`)));
};

const ponerMiniatura = (r, f, id, n, vista) => {
  if (r.abierta !== id) return;
  r.imagenes = r.imagenes.map((imagen) => (imagen.n === n ? { ...imagen, url: `data:${vista.type};base64,${vista.data}` } : imagen));
  pintarImagenes(r, f);
};

export const cargarMiniaturas = (r, f) => {
  const id = r.abierta;
  r.imagenes.filter((imagen) => !imagen.url).forEach((imagen) => verImagen(r.api, id, imagen.n).then((vista) => ponerMiniatura(r, f, id, imagen.n, vista), (error) => mostrarError(f, `No se ha podido ver la imagen ${imagen.n}: ${error.message}`)));
};

export const zonaDeSoltar = (evento) => {
  const f = evento.target.closest(FORMULARIO);
  return f && f.querySelector(`[data-rstep="${f.dataset.step}"] .rv-ed`) ? f : null;
};

export const campoDelPaso = (f) => f.querySelector(`[data-rstep="${f.dataset.step}"] [data-images]`).dataset.for;

export const pintarExtras = (r, f) => {
  f.querySelector('[data-extra-list]').innerHTML = extrasHtml(r.extras);
};

export const quitarExtra = (r, f, i) => {
  r.extras = r.extras.filter((extra, k) => k !== i);
  pintarExtras(r, f);
};
