import { esc } from '../../ui/html.js';
import { inicial, nombreDelProyecto } from './ayudantes-reglas.js';
import { ANADIR, ICONO_EDITAR, ICONO_NOTAS, SIN_ENLACES } from './constantes.js';

const imagenDe = (enlace) => (enlace.image ? `<img class="dir-img" data-marca="imagen-de-enlace" src="${esc(enlace.image)}" alt="" />` : `<span class="dir-img" data-marca="imagen-de-enlace">${esc(inicial(enlace.title))}</span>`);

const botonDeNotas = (enlace, i) => (enlace.notes?.trim() ? `<button type="button" class="modal-close dir-act" data-act="notes" data-i="${i}" title="Ver notas" aria-label="Ver notas de ${esc(enlace.title)}">${ICONO_NOTAS}</button>` : '');

const botonDeEditar = (e, enlace, i) => (e.puedeEditar ? `<button type="button" class="modal-close dir-act" data-act="edit" data-i="${i}" title="Editar" aria-label="Editar ${esc(enlace.title)}">${ICONO_EDITAR}</button>` : '');

const fila = (e, enlace, i) => `<li class="dir-item" data-enlace="${esc(enlace.id)}"><button type="button" class="dir-row" data-act="go" data-i="${i}" title="${esc(enlace.url)}">${imagenDe(enlace)}<span class="dir-text"><span class="dir-title" data-marca="titulo-de-enlace">${esc(enlace.title)}</span><span class="dir-project">${esc(nombreDelProyecto(e.proyectos, enlace.project_id))}</span></span></button>${botonDeNotas(enlace, i)}${botonDeEditar(e, enlace, i)}</li>`;

const pintar = (e) => {
  if (e.fallo) {
    e.lista.innerHTML = `<li class="dir-empty">No se pudieron cargar: ${esc(e.fallo)}</li>`;
    return;
  }
  const filas = e.enlaces.map((enlace, i) => fila(e, enlace, i)).join('') || SIN_ENLACES;
  e.lista.innerHTML = (e.puedeEditar && e.proyectos.length ? ANADIR : '') + filas;
};

export const recargar = async (e) => {
  try {
    [e.proyectos, e.enlaces] = await Promise.all([e.api('/access/projects'), e.api('/links')]);
    e.fallo = null;
  } catch (error) {
    e.fallo = error.message;
  }
  pintar(e);
};

export const actualizar = async (e) => {
  e.actualizar.disabled = true;
  e.actualizar.classList.add('loading');
  await recargar(e);
  e.actualizar.disabled = false;
  e.actualizar.classList.remove('loading');
};

export const alAbrir = (e) => {
  if (!e.caja.hidden) recargar(e);
};

export const mostrar = (e, visible, puedeEditar) => {
  const aparece = visible && e.caja.hidden;
  e.caja.hidden = !visible;
  if (puedeEditar !== e.puedeEditar) {
    e.puedeEditar = puedeEditar;
    pintar(e);
  }
  if (!puedeEditar) e.settings.showSide(false);
  if (aparece) recargar(e);
};
