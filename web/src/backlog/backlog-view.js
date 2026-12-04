import '../issues/issues.css';
import './backlog.css';
import { esc } from '../ui/html.js';
import { peoplePicker } from '../ui/picker.js';
import { knowsOrigin, originOf } from '../issues/origin.js';

const assignHtml = ({ people, busy, issue }) => `<form class="bl-act bl-act-form" data-assign-form><h5>Asignar</h5>
    <div class="bl-act-row">${peoplePicker({ name: 'to', id: 'bl-assign-to', people: people.filter((p) => knowsOrigin(p.groups, issue)), empty: `Nadie con el conocimiento de ${originOf(issue)}` })}<button type="submit" class="lab-btn primary" ${busy ? 'disabled' : ''}>${busy ? 'Asignando…' : 'Asignar'}</button></div>
    <small class="bl-act-note">Pasará a su mesa como cogida.</small></form>`;

export const mountBacklogView = (root, { api, toast, crearBacklog, crearPanelDeLaIssue }) => {
  let people = [], side = { busy: false, error: null };
  const asignacion = {
    preparar: async () => { people = people.length ? people : await api.people(); },
    errorHtml: () => (side.error ? `<p class="bl-err">${esc(side.error)}</p>` : ''),
    formularioHtml: (issue) => assignHtml({ people, busy: side.busy, issue }),
    olvidar: () => { side = { busy: false, error: null }; },
  };
  const panel = crearPanelDeLaIssue(root, { api, avisar: toast, alCambiar: () => backlog.pintar(), asignacion });
  const backlog = crearBacklog(root, { api, avisar: toast, lateral: panel, alPulsarFila: panel.alternar });
  const act = async (go, done) => {
    side = { busy: true, error: null }; panel.repintar();
    try { await go(); side = { busy: false, error: null }; done?.(); await backlog.ponerseAlDia(); }
    catch (err) { side = { busy: false, error: err.message }; panel.repintar(); }
  };
  root.addEventListener('submit', (e) => {
    if (!e.target.matches('[data-assign-form]')) return;
    e.preventDefault();
    const to = e.target.elements.to.value;
    if (!to) { side = { ...side, error: 'Elige a quién asignarla.' }; return panel.repintar(); }
    const name = people.find((u) => u.id === to)?.name || 'esa persona';
    act(() => api.assign(panel.abierta(), to), () => { toast?.(`Asignada a ${name}: ya está en su mesa.`); panel.cerrar(); });
  });

  return { show: backlog.ensenar };
};
