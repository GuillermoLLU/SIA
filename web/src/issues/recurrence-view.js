// El cableado de la pestaña Recurrencia y su ventana (el HTML, recurrence.js):
// «Buscar recurrencia» abre la ventana con los filtros del método; sus filtros
// piden al bridge las que los cumplen y la repintan sin perder las elegidas;
// las palabras clave buscan mientras se escribe (con una pausa); «Ver detalle» abre la incidencia
// dentro de la ventana, como en Escalar, sin marcarla. «Relacionar» pide al bridge el plan, con las
// relaciones de Remedy de ahora, y lo enseña para confirmarlo (en un grupo nuevo, se puede elegir
// otra padre: el plan se vuelve a pedir); «Confirmar y relacionar» lo escribe en Remedy (el bridge
// deja la nota [RECURRENCIA]).
// «Sin recurrencia» deja la nota que lo dice. Después, se relee la issue.
// La ventana se cierra con Cancelar, pulsando fuera (la vista de Issues) o con Escape (con el detalle
// abierto, Escape vuelve al listado).
//
// deps: root · api (recurrence, recurrencePlan, relateRecurrence, addNote, get) · toast · current(): la issue abierta · onSaved(id)
import { onEscape } from '../ui/dialog.js';
import { openPicker, closePickers } from '../ui/picker.js';
import { recurrenceModalHtml, recurrenceDetailHtml, SEARCH_FIELDS } from './recurrence.js';

const TYPING_MS = 350;   // la pausa al escribir las palabras clave antes de buscar

export const createRecurrence = ({ root, api, toast, current, onSaved }) => {
  let state = null;   // con la ventana abierta: { issue, search, picked, busy, error }
  let offEscape = null;
  let asked = 0;      // la última búsqueda: una respuesta que llega tarde no pisa a la siguiente
  let typing = null;  // la pausa de las palabras clave
  let typed = null;   // lo último escrito en ellas: un repintado no lo pisa
  const modal = () => root.querySelector('[data-recur-form]')?.closest('.iss-modal') || null;
  const paint = () => {
    const m = modal();
    if (!m || !state) return;
    // escribiendo las palabras clave: el campo sigue con el foco y con lo escrito
    const writing = document.activeElement?.name === SEARCH_FIELDS.q;
    m.innerHTML = recurrenceModalHtml(state);
    const q = m.querySelector(`[name="${SEARCH_FIELDS.q}"]`);
    if (q && typed !== null) q.value = typed;
    if (q && writing) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
  };
  const detailBox = () => root.querySelector('[data-recur-detail-box]');
  const detailOpen = () => detailBox() && !detailBox().hidden;
  const closeDetail = () => {
    const box = detailBox();
    if (!box) return;
    box.hidden = true;
    box.innerHTML = '';
    box.closest('form')?.classList.remove('detailing');
  };
  const openDetail = async (btn) => {
    const id = btn.dataset.recurDetail;
    const card = state?.search.candidates.find((c) => c.id === id) || {};
    btn.disabled = true;
    try {
      const got = await api.get(id);
      const box = detailBox();
      if (!box || !state) return;
      box.innerHTML = recurrenceDetailHtml(got.issue, card);
      box.hidden = false;
      box.closest('form').classList.add('detailing');
      box.querySelector('[data-recur-detail-back]').focus({ preventScroll: true });
    } catch (err) {
      if (state) { state = { ...state, error: err.message }; paint(); }
    } finally {
      btn.disabled = false;
    }
  };
  const close = () => {
    clearTimeout(typing);
    typed = null;
    modal()?.remove();
    offEscape?.();
    offEscape = null;
    state = null;
  };

  // filters: { center, module } ('' = todos), o null: los del método
  const search = async (filters) => {
    const issue = current();
    if (!issue) return null;
    const n = ++asked;
    const got = await api.recurrence(issue.id, filters);
    return n === asked && current() === issue ? got : null;
  };

  const open = async (btn) => {
    btn.disabled = true;
    try {
      const issue = current();
      const got = await search(null);
      if (!got) return;
      state = { issue, search: got, picked: new Set(), busy: false, error: '', link: issue.link || null };
      root.insertAdjacentHTML('beforeend', `<div class="iss-modal">${recurrenceModalHtml(state)}</div>`);
      offEscape = onEscape(() => (openPicker(root) ? closePickers(root) : state?.plan ? backToList() : detailOpen() ? closeDetail() : close()));
    } catch (err) {
      (toast?.error || toast)?.(err.message);
    } finally {
      btn.disabled = false;
    }
  };

  const refilter = async (filters) => {
    try {
      const got = await search(filters);
      if (got && state) { state = { ...state, search: got, error: '' }; paint(); }
    } catch (err) {
      if (state) { state = { ...state, error: err.message }; paint(); }
    }
  };

  // el plan para confirmar; parent: la padre elegida en un grupo nuevo
  const askPlan = async (parent = '') => {
    if (!state || state.busy || !state.picked.size) return;
    const { issue } = state;
    state = { ...state, busy: true, error: '' };
    paint();
    try {
      const plan = await api.recurrencePlan(issue.id, [...state.picked], parent);
      if (state) { state = { ...state, busy: false, plan }; paint(); }
    } catch (err) {
      if (state) { state = { ...state, busy: false, error: err.message }; paint(); }
    }
  };
  const backToList = () => { if (state && !state.busy) { state = { ...state, plan: null, error: '' }; paint(); } };

  const relate = async () => {
    if (!state?.plan || state.busy) return;
    const { issue, plan } = state;
    state = { ...state, busy: true, error: '' };
    paint();
    try {
      const r = await api.relateRecurrence(issue.id, [...state.picked], plan.kind === 'new' ? plan.parent : '');
      close();
      await onSaved?.(issue.id);
      toast?.(r.warning || (r.kind === 'join' ? `Unida en Remedy al grupo de ${r.parent}.` : `Grupo nuevo en Remedy: la padre es ${r.parent}.`));
    } catch (err) {
      if (state) { state = { ...state, busy: false, error: err.message }; paint(); }
    }
  };

  const noRecurrence = async (btn) => {
    const issue = current();
    btn.disabled = true;
    try {
      const r = await api.addNote(issue.id, btn.title, { visibility: 'internal', tag: 'RECURRENCIA' });
      await onSaved?.(issue.id);
      toast?.(r.warning || 'Nota de recurrencia añadida: sin recurrencia.');
    } catch (err) {
      btn.disabled = false;
      (toast?.error || toast)?.(err.message);
    }
  };

  // los filtros (ui/picker.js lanza «input» en su campo oculto): se busca con los dos; las tarjetas, a lo elegido
  root.addEventListener('input', (e) => {
    const name = e.target?.name;
    if (!state) return;
    const { filters } = state.search;
    if (name === SEARCH_FIELDS.q) {
      typed = e.target.value;
      clearTimeout(typing);
      typing = setTimeout(() => refilter({ ...filters, q: typed.trim() }), TYPING_MS);
      return;
    }
    if (name !== SEARCH_FIELDS.center && name !== SEARCH_FIELDS.module) return;
    refilter({ ...filters, q: typed ?? filters.q, [name === SEARCH_FIELDS.center ? 'center' : 'module']: e.target.value });
  });
  root.addEventListener('change', (e) => {
    if (state?.plan && e.target?.name === SEARCH_FIELDS.parent) { askPlan(e.target.value); return; }
    if (!state || e.target?.name !== SEARCH_FIELDS.pick) return;
    const picked = new Set(state.picked);
    if (e.target.checked) picked.add(e.target.value); else picked.delete(e.target.value);
    state = { ...state, picked, error: '' };
    paint();
  });
  root.addEventListener('submit', (e) => {
    if (!e.target.matches?.('[data-recur-form]')) return;
    e.preventDefault();
    // Intro en las palabras clave busca ya, no relaciona
    if (document.activeElement?.name === SEARCH_FIELDS.q) {
      clearTimeout(typing);
      refilter({ ...state.search.filters, q: (typed ?? '').trim() });
      return;
    }
    askPlan();
  });
  root.addEventListener('click', (e) => {
    if (!current()) return;
    const t = e.target;
    const openBtn = t.closest?.('[data-recur-open]');
    if (openBtn) { open(openBtn); return; }
    if (t.closest?.('[data-recur-reset]')) { typed = null; refilter(null); return; }
    const detail = t.closest?.('[data-recur-detail]');   // dentro de la tarjeta: verlo no la marca
    if (detail) { e.preventDefault(); openDetail(detail); return; }
    if (t.closest?.('[data-recur-detail-back]')) { closeDetail(); return; }
    if (t.closest?.('[data-recur-confirm-back]')) { backToList(); return; }
    if (t.closest?.('[data-recur-confirm]')) { relate(); return; }
    const none = t.closest?.('[data-recur-none]');
    if (none) noRecurrence(none);
  });
  // la vista de Issues quita la ventana con Cancelar o pulsando fuera: después de cada clic, si ya no
  // está, se limpia lo nuestro (sobre todo, el Escape, que si no se quedaría con la siguiente pulsación)
  root.addEventListener('click', () => setTimeout(() => { if (state && !modal()) close(); }));
};
