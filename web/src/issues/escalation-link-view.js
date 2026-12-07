// El cableado del escalado del grupo (el HTML, escalation-link.js): «Ver Jira» y «Vincular al escalado» de la
// pestaña Relaciones abren su ventana, que pide al bridge el detalle del Jira; pulsar una de las incidencias que lo
// llevan (en la pestaña o en la ventana) abre su detalle de Remedy dentro de la ventana, con «Volver al escalado».
// Si le falta su análisis, se escribe en la ventana («Usar como base» copia el de la relacionada para retocarlo);
// «Vincular al escalado» lo manda con la vinculación (Remedy y, con el Sandbox, el comentario en Jira) y se relee la issue.
// La ventana se cierra con Cerrar, pulsando fuera (la vista de Issues) o con Escape (con un detalle abierto, Escape
// vuelve al escalado).
//
// deps: root · api (escalation, linkEscalation, detail) · toast · current(): la issue abierta · onSaved(id)
import { onEscape } from '../ui/dialog.js';
import { escalationModalHtml, linkState, ANALYSIS_FIELD } from './escalation-link.js';

export const createEscalationLink = ({ root, api, toast, current, onSaved }) => {
  let state = null;   // con la ventana abierta: { issue, key, d, busy, error, analysis, view }
  let offEscape = null;
  const modal = () => root.querySelector('[data-el-form]')?.closest('.iss-modal') || null;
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
      if (state && got?.issue) { state = { ...state, view: { id, issue: got.issue } }; paint(); modal()?.querySelector('[data-el-back]')?.focus({ preventScroll: true }); }
    } catch (err) {
      if (state) { state = { ...state, error: err.message }; paint(); }
    }
  };
  const back = () => { if (state?.view) { state = { ...state, view: null }; paint(); } };

  // inc: abrir ya en el detalle de esa incidencia (desde la pestaña)
  const open = async (key, inc = null) => {
    const issue = current();
    if (!issue) return;
    close();
    state = { issue, key, d: null, busy: false, error: '', analysis: '', view: null };
    root.insertAdjacentHTML('beforeend', `<div class="iss-modal">${escalationModalHtml({ ...state, link: issue.link || null })}</div>`);
    offEscape = onEscape(() => (state?.view ? back() : close()));
    if (inc) showIncident(inc);
    try {
      const d = await api.escalation(issue.id, key);
      if (state?.key === key) {
        state = { ...state, d };
        paint();
        if (!state.view) modal()?.querySelector(`[name="${ANALYSIS_FIELD}"], .rv-next:not([disabled]), [data-act-cancel]`)?.focus({ preventScroll: true });
      }
    } catch (err) {
      if (state?.key === key) { state = { ...state, error: err.message }; paint(); }
    }
  };

  // al escribir el análisis: sin repintar (no se pierde el foco), solo el botón y lo que dice el pie
  const syncFoot = () => {
    const m = modal();
    if (!m || !state?.d) return;
    const s = linkState(state.d, state.analysis);
    const btn = m.querySelector('.rv-next');
    if (btn) btn.disabled = state.busy || !s.can;
    const foot = m.querySelector('[data-el-state]');
    if (foot) foot.textContent = s.text;
  };

  const link = async () => {
    if (!state?.d || state.busy || !linkState(state.d, state.analysis).can) return;
    const { issue, key, analysis } = state;
    state = { ...state, busy: true, error: '' };
    paint();
    try {
      const r = await api.linkEscalation(issue.id, key, analysis);
      close();
      await onSaved?.(issue.id);
      toast?.(r.warning || `${r.analysis ? 'Análisis anotado y vinculada' : 'Vinculada'} a ${key}: Pendiente de proveedor${r.jira === 'commented' ? ', y comentado en el Jira' : ''}.`);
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
      else open(inc.dataset.elKey, inc.dataset.elInc);
      return;
    }
    if (t.closest?.('[data-el-back]')) { back(); return; }
    const base = t.closest?.('[data-el-base]');
    if (base && state?.d) {
      const r = state.d.analysis?.related.find((x) => x.id === base.dataset.elBase);
      const field = modal()?.querySelector(`[name="${ANALYSIS_FIELD}"]`);
      if (!r?.note || !field) return;
      state = { ...state, analysis: `${field.value.trim() ? `${field.value.trim()}\n\n` : ''}${r.note.text}` };
      field.value = state.analysis;
      field.focus();
      syncFoot();
      return;
    }
    const btn = t.closest?.('[data-el-open]');
    if (btn && current()) open(btn.dataset.elOpen);
  });
  root.addEventListener('input', (e) => {
    if (!state || e.target?.name !== ANALYSIS_FIELD) return;
    state = { ...state, analysis: e.target.value };
    syncFoot();
  });
  root.addEventListener('submit', (e) => {
    if (!e.target.matches?.('[data-el-form]')) return;
    e.preventDefault();
    link();
  });
  // la vista de Issues quita la ventana con Cerrar o pulsando fuera: después de cada clic, si ya no está, se limpia lo nuestro
  root.addEventListener('click', () => setTimeout(() => { if (state && !modal()) close(); }));
};
