import { marcadoLista } from './ayudantes.js';
import { abrirEditor } from './ayudantes-panel.js';

export const pintar = (p) => {
  p.host.innerHTML = marcadoLista(p.state(), p.confirmar);
};

const borrar = async (p, id) => {
  try {
    await p.api(`/users/roles/${encodeURIComponent(id)}`, { method: 'DELETE' });
    p.toast('Rol borrado');
    p.confirmar = null;
    await p.reload();
    pintar(p);
  } catch (error) {
    p.toast(error.message);
  }
};

const rolDe = (p, id) => p.state().roles.find((rol) => rol.id === id);

const confirmarBorrado = (p, id) => {
  p.confirmar = id;
  pintar(p);
};

export const alPulsar = (p, evento) => {
  const objetivo = evento.target;
  if (objetivo.closest('[data-new-role]')) return abrirEditor(p, null);
  const editar = objetivo.closest('[data-edit]')?.dataset.edit;
  if (editar) return abrirEditor(p, rolDe(p, editar));
  const quitar = objetivo.closest('[data-del]')?.dataset.del;
  if (quitar) return confirmarBorrado(p, quitar);
  if (objetivo.closest('[data-del-no]')) return confirmarBorrado(p, null);
  const si = objetivo.closest('[data-del-yes]')?.dataset.delYes;
  return si ? borrar(p, si) : undefined;
};

export const alElegirRegla = (p, evento) => {
  if (evento.target.name === 'role-rule') p.regla = evento.target.value || null;
};
