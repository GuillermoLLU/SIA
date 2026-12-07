// El cableado del escalado del grupo (el HTML, escalation-link.js): «Ver Jira» y «Vincular al escalado» de la
// pestaña Relaciones abren su ventana, que pide al bridge el detalle del Jira; pulsar una de las incidencias que lo
// llevan (en la pestaña o en la ventana) abre su detalle de Remedy dentro de la ventana, con «Volver al escalado».
// «Vincular al escalado» (en la ventana o, ya abriéndola, en la pestaña) está disponible en un escalado vivo: si falta
// una nota obligatoria (su análisis), abre el aviso de notas obligatorias, como el de Escalar, donde se escribe
// («Usar como base» copia el de la relacionada para retocarlo) y «Anotar y vincular» lo manda con la vinculación
// (Remedy y, con el Sandbox, el comentario en Jira). Después, se relee la issue.
// La ventana se cierra con Cerrar, pulsando fuera (la vista de Issues) o con Escape (con un detalle o el aviso
// abiertos, Escape vuelve al escalado).
//
// deps: root · api (escalation, linkEscalation, detail) · toast · current(): la issue abierta · onSaved(id)
import { onEscape } from '../ui/dialog.js';
import { escalationModalHtml, linkState, needsAnalysis, ANALYSIS_FIELD } from './escalation-link.js';

export const createEscalationLink = ({ root, api, toast, current, onSaved }) => {
  let state = null;   // con la ventana abierta: { issue, key, d, busy, error, analysis, view, blocked }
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
  // el aviso de notas obligatorias, con el campo del análisis
  const block = () => {
    state = { ...state, blocked: true, view: null, error: '' };
    paint();
    modal()?.querySelector(`[name="${ANALYSIS_FIELD}"], [data-el-unblock]`)?.focus({ preventScroll: true });
  };

  // inc: abrir ya en el detalle de esa incidencia; linking: desde «Vincular al escalado» de la pestaña
  const open = async (key, { inc = null, linking = false } = {}) => {
    const issue = current();
    if (!issue) return;
    close();
    state = { issue, key, d: null, busy: false, error: '', analysis: '', view: null, blocked: false };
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

  // al escribir el análisis: sin repintar (no se pierde el foco), solo el botón
  const syncWrite = () => {
    const btn = modal()?.querySelector('[data-el-write]');
    if (btn) btn.disabled = !!state?.busy || !state?.analysis.trim();
  };

  const link = async () => {
    if (!state?.d || state.busy || !linkState(state.d).can) return;
    // falta una nota obligatoria: el aviso, para escribirla
    if (needsAnalysis(state.d) && (!state.blocked || !state.analysis.trim())) { if (!state.blocked) block(); return; }
    const { issue, key, analysis } = state;
    state = { ...state, busy: true, error: '' };
    paint();
    try {
      const r = await api.linkEscalation(issue.id, key, needsAnalysis(state.d) ? analysis : '');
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
      else open(inc.dataset.elKey, { inc: inc.dataset.elInc });
      return;
    }
    if (t.closest?.('[data-el-back], [data-el-unblock]')) { back(); return; }
    if (t.closest?.('[data-el-write]')) { link(); return; }
    const base = t.closest?.('[data-el-base]');
    if (base && state?.d) {
      const r = state.d.analysis?.related.find((x) => x.id === base.dataset.elBase);
      const field = modal()?.querySelector(`[name="${ANALYSIS_FIELD}"]`);
      if (!r?.note || !field) return;
      state = { ...state, analysis: `${field.value.trim() ? `${field.value.trim()}\n\n` : ''}${r.note.text}` };
      field.value = state.analysis;
      field.focus();
      syncWrite();
      return;
    }
    const btn = t.closest?.('[data-el-open]');
    if (btn && current()) open(btn.dataset.elOpen, { linking: 'elLink' in btn.dataset });
  });
  root.addEventListener('input', (e) => {
    if (!state || e.target?.name !== ANALYSIS_FIELD) return;
    state = { ...state, analysis: e.target.value };
    syncWrite();
  });
  root.addEventListener('submit', (e) => {
    if (!e.target.matches?.('[data-el-form]')) return;
    e.preventDefault();
    link();
  });
  // la vista de Issues quita la ventana con Cerrar o pulsando fuera: después de cada clic, si ya no está, se limpia lo nuestro
  root.addEventListener('click', () => setTimeout(() => { if (state && !modal()) close(); }));
};
