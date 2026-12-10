import { esc, TRASH_ICON } from '../../ui/html.js';
import { setStatus } from '../../ui/dom.js';
import { BOTON_DEL_BORRADO, NO_SE_BORRA, NO_SE_CARGAN, SIN_PROYECTOS, TITULO_DEL_BORRADO } from './constantes.js';

const etiquetaDeEntradas = (entradas) => `${entradas} ${entradas === 1 ? 'entrada' : 'entradas'}`;

const fila = (proyecto) => `<li data-id="${esc(proyecto.id)}" data-name="${esc(proyecto.name)}" data-entries="${esc(proyecto.entries)}">
      <span class="project-name">${esc(proyecto.name)}</span><span class="project-count">${etiquetaDeEntradas(proyecto.entries)}</span>
      <button type="button" class="icon-btn danger" data-remove title="Eliminar proyecto" aria-label="Eliminar proyecto">${TRASH_ICON}</button></li>`;

export const piezas = (dependencias) => ({
  ...dependencias,
  lista: document.getElementById('project-list'),
  nombre: document.getElementById('project-name'),
  boton: document.getElementById('project-add'),
  estado: document.getElementById('project-status'),
  caja: document.querySelector('.settings-box[data-pane="administracion"]'),
});

export const recargar = async (vista) => {
  try {
    const proyectos = await vista.api('/admin/projects');
    vista.lista.innerHTML = proyectos.length ? proyectos.map(fila).join('') : SIN_PROYECTOS;
  } catch (error) {
    setStatus(vista.estado, `${NO_SE_CARGAN}${error.message}`, 'bad');
  }
};

export const crearProyecto = async (vista) => {
  setStatus(vista.estado, '');
  try {
    const proyecto = await vista.api('/admin/projects', { method: 'POST', body: { name: vista.nombre.value } });
    vista.nombre.value = '';
    await recargar(vista);
    vista.toast(`Proyecto «${proyecto.name}» creado`);
  } catch (error) {
    setStatus(vista.estado, error.message, 'bad');
  }
};

const borrarProyecto = async (vista, { id, name: nombre, entries: entradas }) => {
  if (!await vista.dialogs.confirm(TITULO_DEL_BORRADO, `Se eliminará <strong>${esc(nombre)}</strong> con sus ${etiquetaDeEntradas(Number(entradas))}, sus enlaces y sus skills, y nadie podrá verlo. Irreversible.`, BOTON_DEL_BORRADO)) return;
  setStatus(vista.estado, '');
  try {
    await vista.api(`/admin/projects/${encodeURIComponent(id)}`, { method: 'DELETE' });
    await recargar(vista);
  } catch (error) {
    setStatus(vista.estado, `${NO_SE_BORRA}${error.message}`, 'bad');
  }
};

export const alPulsarEnLaLista = (vista, evento) => {
  const papelera = evento.target.closest('[data-remove]');
  if (papelera) borrarProyecto(vista, papelera.closest('li').dataset);
};
