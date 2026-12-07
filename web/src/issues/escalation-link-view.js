// El cableado del escalado del grupo (el HTML, escalation-link.js): «Ver Jira» y «Vincular al escalado» de la
// pestaña Relaciones abren su ventana, que pide al bridge el detalle del Jira; pulsar una de las incidencias que lo
// llevan (en la pestaña o en la ventana) abre su detalle de Remedy dentro de la ventana, con «Volver al escalado».
// «Vincular al escalado» (en la ventana o, ya abriéndola, en la pestaña) está disponible en un escalado vivo: si falta
// una nota obligatoria (su análisis), abre el aviso de notas obligatorias, como el de Escalar, que dice cuál falta; si
// no, vincula (Remedy y, con el Sandbox, el comentario en Jira) y se relee la issue.
// La ventana se cierra con Cerrar, pulsando fuera (la vista de Issues) o con Escape (con un detalle o el aviso
// abiertos, Escape vuelve al escalado).
//
// deps: root · api (escalation, linkEscalation, detail) · toast · current(): la issue abierta · onSaved(id)
import { onEscape } from '../ui/dialog.js';
import { levelOfTicket } from './escalate.js';
import { DESTINATIONS } from './escalate-mock.js';
import { escalationModalHtml, linkState, needsAnalysis } from './escalation-link.js';

export const createEscalationLink = ({ root, api, toast, current, onSaved }) => {
  let state = null;   // con la ventana abierta: { issue, key, d, busy, error, view, blocked }
  let offEscape = null;
  const modal = () => root.querySelector('[data-el-modal]');
  const paint = () => { const m = modal(); if (m && state) m.innerHTML = escalationModalHtml({ ...state, link: state.issue.link || null }); };
  const close = () => {
    modal()?.remove();
    offEscape?.();
    offEscape = null;
    state = null;
  };

  // el detalle de Remedy de una de las que lo llevan, dentro de la ventana
  const showIncident = async (id) => {
    if (!state) return;
    try {
      const got = await api.detail(id);
      if (state && got?.issue) { state = { ...state, view: { id, issue: got.issue }, blocked: false }; paint(); modal()?.querySelector('[data-el-back]')?.focus({ preventScroll: true }); }
    } catch (err) {
      if (state) { state = { ...state, error: err.message }; paint(); }
    }
  };
  const back = () => { if (state?.view || state?.blocked) { state = { ...state, view: null, blocked: false, error: '' }; paint(); } };
  // el aviso de notas obligatorias
  const block = () => {
    state = { ...state, blocked: true, view: null, error: '' };
    paint();
    modal()?.querySelector('[data-el-unblock]')?.focus({ preventScroll: true });
  };

  // inc: abrir ya en el detalle de esa incidencia; linking: desde «Vincular al escalado» de la pestaña
  const open = async (key, { inc = null, linking = false } = {}) => {
    const issue = current();
    if (!issue) return;
    close();
    state = { issue, key, d: null, busy: false, error: '', view: null, blocked: false };
    root.insertAdjacentHTML('beforeend', `<div class="iss-modal" data-el-modal>${escalationModalHtml({ ...state, link: issue.link || null })}</div>`);
    offEscape = onEscape(() => (state?.view || state?.blocked ? back() : close()));
    if (inc) showIncident(inc);
    try {
      const d = await api.escalation(issue.id, key);
      if (state?.key !== key) return;
      state = { ...state, d };
      if (linking && linkState(d).can && needsAnalysis(d) && !state.view) return block();
      paint();
      if (!state.view) modal()?.querySelector('.rv-next:not([disabled]), [data-act-cancel]')?.focus({ preventScroll: true });
    } catch (err) {
      if (state?.key === key) { state = { ...state, error: err.message }; paint(); }
    }
  };

  const link = async () => {
    if (!state?.d || state.busy || !linkState(state.d).can) return;
    // falta una nota obligatoria: el aviso, que lo dice
    if (needsAnalysis(state.d)) { block(); return; }
    const { issue, key } = state;
    state = { ...state, busy: true, error: '' };
    paint();
    try {
      // el nivel de su equipo (del catálogo de destinos, por el proyecto de la clave): a un N3, bug del sistema
      const r = await api.linkEscalation(issue.id, key, levelOfTicket(key, DESTINATIONS));
      close();
      await onSaved?.(issue.id);
      toast?.(r.warning || `Vinculada a ${key}: Pendiente de proveedor y centro avisado${r.categorized ? '; categorizada como bug del sistema' : ''}${r.jira === 'commented' ? ', y comentado en el Jira' : ''}.`);
    } catch (err) {
      if (state) { state = { ...state, busy: false, error: err.message }; paint(); }
    }
  };

  root.addEventListener('click', (e) => {
    const t = e.target;
    const inc = t.closest?.('[data-el-inc]');
    if (inc && current()) {
      // en la ventana, su detalle; en la pestaña, la ventana de su escalado, ya en ese detalle
      if (state && modal()?.contains(inc)) showIncident(inc.dataset.elInc);
      else open(inc.dataset.elKey, { inc: inc.dataset.elInc });
      return;
    }
    if (t.closest?.('[data-el-back], [data-el-unblock]')) { back(); return; }
    const btn = t.closest?.('[data-el-open]');
    if (btn && current()) open(btn.dataset.elOpen, { linking: 'elLink' in btn.dataset });
  });
  root.addEventListener('submit', (e) => {
    if (!e.target.matches?.('[data-el-form]')) return;
    e.preventDefault();
    link();
  });
  // la vista de Issues quita la ventana con Cerrar o pulsando fuera: después de cada clic, si ya no está, se limpia lo nuestro
  root.addEventListener('click', () => setTimeout(() => { if (state && !modal()) close(); }));
};
