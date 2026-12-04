import '../issues/issues.css';
import './backlog.css';
import { sidePanel } from './side-panel.js';

export const mountBacklogView = (root, { api, toast, crearBacklog }) => {
  let opened = null, detail = null, people = [], side = { busy: false, error: null }, now = new Date();

  const sideHtml = () => (detail ? sidePanel({ detail, people, busy: side.busy, error: side.error, now }) : '<p class="bl-empty">Cargando…</p>');
  const paintSide = () => { const el = root.querySelector('[data-side]'); if (el) el.innerHTML = sideHtml(); };
  const closeSide = () => { opened = null; detail = null; side = { busy: false, error: null }; backlog.pintar(); };
  const openIssue = async (id) => {
    opened = id; detail = null; side = { busy: false, error: null };
    backlog.pintar();
    try {
      const [got, team] = await Promise.all([api.get(id), people.length ? people : api.people()]);
      people = team;
      if (opened !== id) return;
      detail = got;
      paintSide();
    } catch (err) {
      if (opened !== id) return;
      toast?.(`No se pudo abrir la incidencia: ${err.message}`);
      closeSide();
    }
  };
  const backlog = crearBacklog(root, { api, avisar: toast, lateral: { abierta: () => opened, html: (ahora) => { now = ahora; return sideHtml(); } }, alPulsarFila: (id) => (id === opened ? closeSide() : openIssue(id)) });
  const act = async (go, done) => {
    side = { busy: true, error: null }; paintSide();
    try { await go(); side = { busy: false, error: null }; done?.(); await backlog.ponerseAlDia(); }
    catch (err) { side = { busy: false, error: err.message }; paintSide(); }
  };
  root.addEventListener('submit', (e) => {
    if (!e.target.matches('[data-assign-form]')) return;
    e.preventDefault();
    const to = e.target.elements.to.value;
    if (!to) { side = { ...side, error: 'Elige a quién asignarla.' }; return paintSide(); }
    const name = people.find((u) => u.id === to)?.name || 'esa persona';
    act(() => api.assign(opened, to), () => { toast?.(`Asignada a ${name}: ya está en su mesa.`); closeSide(); });
  });

  root.addEventListener('click', (e) => {
    if (e.target.closest('[data-side-close]')) return closeSide();
    if (e.target.closest('[data-prioritize]')) return toast?.('Pendiente: priorizar es poner la etiqueta PRIO en Remedy, y SIA aún no puede escribirla. De momento, en Remedy.');
  });

  return { show: backlog.ensenar };
};
