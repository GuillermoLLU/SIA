import { esc } from '../../ui/html.js';
import { pickerHtml } from '../../ui/picker.js';
import { cuerpoDelEnlace, kbDe, miniMarkdown } from './ayudantes-reglas.js';
import { encogerImagen } from './ayudantes-imagen.js';
import { AJUSTANDO } from './constantes.js';

export const pintarImagen = (e) => {
  e.vistaPrevia.innerHTML = e.imagen ? `<img data-marca="vista-previa" src="${esc(e.imagen)}" alt="" />` : '';
  e.quitar.hidden = !e.imagen;
  e.infoDeImagen.textContent = e.imagen ? `${kbDe(e.imagen)} KB` : '';
};

const preparar = (e, { proyecto, titulo, url, notas, imagen }) => {
  e.imagen = imagen;
  e.fichero.value = '';
  e.proyecto.innerHTML = pickerHtml({ id: 'link-f-project-btn', name: 'project', placeholder: 'Elige el conocimiento', value: String(proyecto), groups: [{ options: e.proyectos.map((otro) => ({ value: String(otro.id), label: otro.name })) }] });
  e.titulo.value = titulo;
  e.url.value = url;
  e.notas.value = notas;
  e.error.hidden = true;
  pintarImagen(e);
  e.settings.showSide(true);
};

export const abrirNuevo = (e) => {
  e.alGuardar = () => crear(e);
  e.eliminar.hidden = true;
  preparar(e, { proyecto: e.proyectos[0].id, titulo: '', url: '', notas: '', imagen: null });
};

export const abrirEdicion = (e, enlace) => {
  e.editando = enlace;
  e.alGuardar = () => cambiar(e);
  e.eliminar.hidden = false;
  preparar(e, { proyecto: enlace.project_id, titulo: enlace.title, url: enlace.url, notas: enlace.notes ?? '', imagen: enlace.image });
};

export const abrirNotas = (e, enlace) => {
  e.tituloDeNotas.textContent = enlace.title;
  e.cuerpoDeNotas.innerHTML = `<p>${miniMarkdown(enlace.notes)}</p>`;
  e.ventanaDeNotas.hidden = false;
};

const fallar = (e, error) => {
  e.error.textContent = error.message;
  e.error.hidden = false;
};

const terminar = (e) => {
  e.settings.showSide(false);
  e.alCambiar();
};

const cuerpo = (e) => cuerpoDelEnlace({ proyecto: e.proyecto.querySelector('[name="project"]').value, titulo: e.titulo.value, url: e.url.value, imagen: e.imagen, notas: e.notas.value });

const enviar = async (e, peticion) => {
  try {
    await peticion;
    terminar(e);
  } catch (error) {
    fallar(e, error);
  }
};

const crear = (e) => enviar(e, e.api('/links', { method: 'POST', body: cuerpo(e) }));

const cambiar = (e) => enviar(e, e.api(`/links/${encodeURIComponent(e.editando.id)}`, { method: 'PUT', body: cuerpo(e) }));

export const borrar = async (e) => {
  if (!await e.dialogs.confirm('Eliminar enlace', `Se eliminará <strong>${esc(e.editando.title)}</strong> para todo el equipo. No se puede deshacer.`, 'Eliminar')) return;
  await enviar(e, e.api(`/links/${encodeURIComponent(e.editando.id)}`, { method: 'DELETE' }));
};

export const elegirImagen = async (e) => {
  const [fichero] = e.fichero.files;
  if (!fichero) return;
  e.infoDeImagen.textContent = AJUSTANDO;
  try {
    e.imagen = await encogerImagen(fichero);
    pintarImagen(e);
  } catch (error) {
    e.infoDeImagen.textContent = error.message;
  }
};
