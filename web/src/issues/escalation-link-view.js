// El cableado del escalado del grupo (el HTML, escalation-link.js): «Ver Jira» y «Vincular al escalado» de la
// pestaña Relaciones abren su ventana, que pide al bridge el detalle del Jira; «Vincular al escalado» lo
// escribe (Remedy y, con el Sandbox, el comentario en Jira) y se relee la issue.
// La ventana se cierra con Cerrar, pulsando fuera (la vista de Issues) o con Escape.
//
// deps: root · api (escalation, linkEscalation) · toast · current(): la issue abierta · onSaved(id)
import { onEscape } from '../ui/dialog.js';
import { escalationModalHtml } from './escalation-link.js';

export const createEscalationLink = ({ root, api, toast, current, onSaved }) => {
  let state = null;   // con la ventana abierta: { issue, key, d, busy, error }
  let offEscape = null;
  const modal = () => root.querySelector('[data-el-form]')?.closest('.iss-modal') || null;
  const paint = () => { const m = modal(); if (m && state) m.innerHTML = escalationModalHtml({ ...state, link: state.issue.link || null }); };
  const close = () => {
    modal()?.remove();
    offEscape?.();
    offEscape = null;
    state = null;
  };

  const open = async (key) => {
    const issue = current();
    if (!issue) return;
    close();
    state = { issue, key, d: null, busy: false, error: '' };
    root.insertAdjacentHTML('beforeend', `<div class="iss-modal">${escalationModalHtml({ ...state, link: issue.link || null })}</div>`);
    offEscape = onEscape(close);
    try {
      const d = await api.escalation(issue.id, key);
      if (state?.key === key) { state = { ...state, d }; paint(); modal()?.querySelector('.rv-next:not([disabled]), [data-act-cancel]')?.focus(); }
    } catch (err) {
      if (state?.key === key) { state = { ...state, error: err.message }; paint(); }
    }
  };

  const link = async () => {
    if (!state?.d || state.busy) return;
    const { issue, key } = state;
    state = { ...state, busy: true, error: '' };
    paint();
    try {
      const r = await api.linkEscalation(issue.id, key);
      close();
      await onSaved?.(issue.id);
      toast?.(r.warning || `Vinculada a ${key}: Pendiente de proveedor${r.jira === 'commented' ? ', y comentado en el Jira' : ''}.`);
    } catch (err) {
      if (state) { state = { ...state, busy: false, error: err.message }; paint(); }
    }
  };

  root.addEventListener('click', (e) => {
    const btn = e.target.closest?.('[data-el-open]');
    if (btn && current()) open(btn.dataset.elOpen);
  });
  root.addEventListener('submit', (e) => {
    if (!e.target.matches?.('[data-el-form]')) return;
    e.preventDefault();
    link();
  });
  // la vista de Issues quita la ventana con Cerrar o pulsando fuera: después de cada clic, si ya no está, se limpia lo nuestro
  root.addEventListener('click', () => setTimeout(() => { if (state && !modal()) close(); }));
};
