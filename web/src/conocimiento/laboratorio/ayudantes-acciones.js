import { esc } from '../../ui/html.js';
import { listaDeFicheros, nombreDelProyecto } from './ayudantes-reglas.js';
import { pintarEstado } from './ayudantes-editor.js';

export const enExclusiva = (e, accion) => {
  const { abierta } = e;
  if (e.enCurso.has(abierta.id)) return;
  e.enCurso.set(abierta.id, accion(e, abierta).finally(() => e.enCurso.delete(abierta.id)));
};

export const sinPendientes = async (e, aviso, boton) => {
  await e.enCurso.get(e.abierta?.id);
  return !e.abierta?.sucia || e.dialogs.confirm('Cambios sin guardar', aviso, boton);
};

const cerrar = (e) => {
  e.abierta = null;
  e.trabajo.hidden = true;
  if (!e.vista.hidden) e.alVolver();
};

const alTerminar = (e, abierta, enviados, estado) => {
  if (JSON.stringify(listaDeFicheros(abierta.ficheros)) !== JSON.stringify(enviados)) return;
  abierta.sucia = false;
  pintarEstado(e, estado);
};

export const guardar = async (e, abierta) => {
  const ficheros = listaDeFicheros(abierta.ficheros);
  try {
    await e.api(`/drafts/${encodeURIComponent(abierta.id)}`, { method: 'PUT', body: { files: ficheros } });
    abierta.esBorrador = true;
    alTerminar(e, abierta, ficheros, 'borrador guardado');
  } catch (error) {
    await e.dialogs.alert('No se pudo guardar', esc(error.message));
  }
};

const quitarBorrador = async (e, abierta) => {
  try {
    await e.api(`/drafts/${encodeURIComponent(abierta.id)}`, { method: 'DELETE' });
    abierta.esBorrador = false;
  } catch (error) {
    await e.dialogs.alert('Publicada, pero su borrador sigue', esc(error.message));
  }
};

const confirmarPublicacion = (e, abierta, ficheros, scope) => {
  const visibilidad = scope ? `proyecto «${nombreDelProyecto(e.visibilidades, scope)}»` : 'COMÚN (todo el equipo)';
  const resumen = ficheros.map(({ path, content }) => ` • ${path} (${content.length} chars)`).join('\n');
  return e.dialogs.confirm(`Publicar «${abierta.id}»`, `Visibilidad: <strong>${esc(visibilidad)}</strong>. Llegará a quien corresponda en su siguiente chat.<pre>${esc(resumen)}</pre>`, 'Publicar');
};

export const publicar = async (e, abierta) => {
  const scope = e.visibilidad.querySelector('[name="scope"]').value || null;
  const ficheros = listaDeFicheros(abierta.ficheros);
  if (!await confirmarPublicacion(e, abierta, ficheros, scope)) return;
  try {
    await e.api('/skills/publish', { method: 'POST', body: { id: abierta.id, files: ficheros, scope } });
    abierta.scope = scope;
    if (abierta.esBorrador) await quitarBorrador(e, abierta);
    alTerminar(e, abierta, ficheros, 'publicada ✓');
  } catch (error) {
    await e.dialogs.alert('No se pudo publicar', esc(error.message));
  }
};

const queEliminar = (abierta) => (abierta.esBorrador
  ? { ruta: '/drafts', titulo: 'Eliminar borrador', aviso: `Se eliminará el borrador <code>${esc(abierta.id)}</code>. Es solo local: no afecta al catálogo publicado del equipo.`, boton: 'Eliminar' }
  : { ruta: '/skills', titulo: 'Eliminar skill publicada', aviso: `<strong>${esc(abierta.id)}</strong> desaparecerá del catálogo de <strong>todo el equipo</strong> (paleta incluida) y se borrará de la base central. Esta acción es irreversible.`, boton: 'Eliminar para todos' });

export const eliminar = async (e, abierta) => {
  const { ruta, titulo, aviso, boton } = queEliminar(abierta);
  if (!await e.dialogs.confirm(titulo, aviso, boton)) return;
  try {
    await e.api(`${ruta}/${encodeURIComponent(abierta.id)}`, { method: 'DELETE' });
    cerrar(e);
  } catch (error) {
    await e.dialogs.alert('No se pudo eliminar', esc(error.message));
  }
};

export const volver = async (e) => {
  if (!await sinPendientes(e, 'Si vuelves al catálogo perderás los cambios no guardados. ¿Salir igualmente?', 'Salir sin guardar')) return;
  if (e.abierta) cerrar(e);
};
