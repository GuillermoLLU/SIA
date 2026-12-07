// El cableado de la pestaña Relaciones y su ventana (el HTML, recurrence.js), para los dos pasos del
// método: la recurrencia y, después, los antecedentes (mode: 'recurrence' | 'background').
// - «Buscar recurrencia» / «Buscar antecedentes» abren la ventana con los filtros del método (en
//   antecedentes, los últimos 3 meses); sus filtros piden al bridge las que los cumplen y la repintan
//   sin perder las elegidas; las palabras clave buscan mientras se escribe (con una pausa); «Ver
//   detalle» abre la incidencia dentro de la ventana, como en Escalar, sin marcarla.
// - «Relacionar» pide al bridge el plan, con las relaciones de Remedy de ahora, y lo enseña para
//   confirmarlo (en un grupo nuevo, se puede elegir otra padre: el plan se vuelve a pedir); «Confirmar
//   y relacionar» lo escribe en Remedy (el bridge deja la nota del paso).
// - Hecha la recurrencia (relacionando o con «Sin recurrencia»), vienen los antecedentes: si su grupo
//   no los tiene, se abre su búsqueda; si los tiene, se dice que se registren.
// - «Sin recurrencia», «Sin antecedentes» y «Registrar antecedentes» dejan su nota. Después, se relee la issue.
// La ventana se cierra con Cancelar, pulsando fuera (la vista de Issues) o con Escape (con el detalle o
// el plan abiertos, Escape vuelve al listado).
//
// deps: root · api (recurrence, recurrencePlan, relateRecurrence, recurrenceNone, background, backgroundPlan,
// relateBackground, backgroundNone, backgroundRegister, detail) · toast · current(): la issue abierta · onSaved(id)
import { onEscape } from '../ui/dialog.js';
import { openPicker, closePickers } from '../ui/picker.js';
import { recurrenceModalHtml, recurrenceDetailHtml, SEARCH_FIELDS } from './recurrence.js';

const TYPING_MS = 350;   // la pausa al escribir las palabras clave antes de buscar

export const createRecurrence = ({ root, api, toast, current, onSaved }) => {
  // las llamadas de cada paso
  const CALLS = {
    recurrence: { search: (id, f) => api.recurrence(id, f), plan: (id, to, p) => api.recurrencePlan(id, to, p), relate: (id, to, p) => api.relateRecurrence(id, to, p) },
    background: { search: (id, f) => api.background(id, f), plan: (id, to, p, d) => api.backgroundPlan(id, to, p, d), relate: (id, to, p, d) => api.relateBackground(id, to, p, d) },
  };
  let state = null;   // con la ventana abierta: { mode, issue, search, picked, busy, error, link, plan }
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
  const fail = (err) => (toast?.error || toast)?.(err.message);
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
      const got = await api.detail(id);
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

  // filters: { center, module, q, days? } ('' = todos), o null: los del método
  const search = async (mode, filters) => {
    const issue = current();
    if (!issue) return null;
    const n = ++asked;
    const got = await CALLS[mode].search(issue.id, filters);
    return n === asked && current() === issue ? got : null;
  };

  const open = async (mode, btn) => {
    if (btn) btn.disabled = true;
    try {
      const issue = current();
      const got = await search(mode, null);
      if (!got) return;
      close();   // una sola ventana: la de un paso deja sitio a la del otro
      state = { mode, issue, search: got, picked: new Set(), busy: false, error: '', link: issue.link || null, plan: null };
      root.insertAdjacentHTML('beforeend', `<div class="iss-modal">${recurrenceModalHtml(state)}</div>`);
      offEscape = onEscape(() => (openPicker(root) ? closePickers(root) : state?.plan ? backToList() : detailOpen() ? closeDetail() : close()));
    } catch (err) {
      fail(err);
    } finally {
      if (btn) btn.disabled = false;
    }
  };

  const refilter = async (filters) => {
    if (!state) return;
    try {
      const got = await search(state.mode, filters);
      if (got && state) { state = { ...state, search: got, error: '' }; paint(); }
    } catch (err) {
      if (state) { state = { ...state, error: err.message }; paint(); }
    }
  };
  // los filtros de ahora, con un cambio (y en antecedentes, el periodo)
  const filtersWith = (change) => {
    const { filters, days } = state.search;
    return { ...filters, q: typed ?? filters.q, ...(state.mode === 'background' ? { days } : {}), ...change };
  };

  // el plan para confirmar; parent: la padre elegida en un grupo nuevo
  const askPlan = async (parent = '') => {
    if (!state || state.busy || !state.picked.size) return;
    const { issue, mode } = state;
    state = { ...state, busy: true, error: '' };
    paint();
    try {
      const plan = await CALLS[mode].plan(issue.id, [...state.picked], parent, state.search.days);
      if (state) { state = { ...state, busy: false, plan }; paint(); }
    } catch (err) {
      if (state) { state = { ...state, busy: false, error: err.message }; paint(); }
    }
  };
  const backToList = () => { if (state && !state.busy) { state = { ...state, plan: null, error: '' }; paint(); } };

  // Hecha la recurrencia, los antecedentes: si su grupo no los tiene, se abre su búsqueda
  const afterRecurrence = async (next) => {
    if (next === 'search') await open('background');
    else if (next === 'register') toast?.('Su grupo ya tiene antecedentes: regístralos en Relaciones.');
  };

  const relate = async () => {
    if (!state?.plan || state.busy) return;
    const { issue, plan, mode } = state;
    state = { ...state, busy: true, error: '' };
    paint();
    try {
      const r = await CALLS[mode].relate(issue.id, [...state.picked], plan.kind === 'new' ? plan.parent : '', state.search.days);
      close();
      await onSaved?.(issue.id);
      toast?.(r.warning || (r.kind === 'join' ? `Unidas en Remedy al grupo de ${r.parent}.` : `Grupo nuevo en Remedy: la padre es ${r.parent}.`));
      if (mode === 'recurrence') await afterRecurrence(r.next);
    } catch (err) {
      if (state) { state = { ...state, busy: false, error: err.message }; paint(); }
    }
  };

  // una nota de un paso, sin relacionar: «Sin recurrencia», «Sin antecedentes» o «Registrar antecedentes»
  const noteOnly = async (btn, call, done) => {
    const issue = current();
    btn.disabled = true;
    try {
      const r = await call(issue.id);
      close();
      await onSaved?.(issue.id);
      toast?.(r.warning || done);
      return r;
    } catch (err) {
      btn.disabled = false;
      fail(err);
      return null;
    }
  };

  // los filtros (ui/picker.js lanza «input» en su campo oculto): se busca con todos; las tarjetas, a lo elegido
  root.addEventListener('input', (e) => {
    const name = e.target?.name;
    if (!state) return;
    if (name === SEARCH_FIELDS.q) {
      typed = e.target.value;
      clearTimeout(typing);
      typing = setTimeout(() => refilter(filtersWith({ q: typed.trim() })), TYPING_MS);
      return;
    }
    if (name === SEARCH_FIELDS.center) refilter(filtersWith({ center: e.target.value }));
    else if (name === SEARCH_FIELDS.module) refilter(filtersWith({ module: e.target.value }));
    else if (name === SEARCH_FIELDS.days) refilter(filtersWith({ days: e.target.value }));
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
      refilter(filtersWith({ q: (typed ?? '').trim() }));
      return;
    }
    askPlan();
  });
  root.addEventListener('click', (e) => {
    if (!current()) return;
    const t = e.target;
    const openRecurrence = t.closest?.('[data-recur-open]');
    if (openRecurrence) { open('recurrence', openRecurrence); return; }
    const openBackground = t.closest?.('[data-bg-open]');
    if (openBackground) { open('background', openBackground); return; }
    if (t.closest?.('[data-recur-reset]')) { typed = null; refilter(state?.mode === 'background' ? { days: state.search.days } : null); return; }
    const detail = t.closest?.('[data-recur-detail]');   // dentro de la tarjeta: verlo no la marca
    if (detail) { e.preventDefault(); openDetail(detail); return; }
    if (t.closest?.('[data-recur-detail-back]')) { closeDetail(); return; }
    if (t.closest?.('[data-recur-confirm-back]')) { backToList(); return; }
    if (t.closest?.('[data-recur-confirm]')) { relate(); return; }
    const none = t.closest?.('[data-recur-none]');
    if (none) {
      noteOnly(none, (id) => api.recurrenceNone(id), 'Nota de recurrencia añadida: sin recurrencia.').then((r) => r && afterRecurrence(r.next));
      return;
    }
    const noBackground = t.closest?.('[data-bg-none]');
    // desde la ventana, el periodo buscado; desde la pestaña, los últimos 3 meses
    if (noBackground) { const days = state?.mode === 'background' ? state.search.days : 90; noteOnly(noBackground, (id) => api.backgroundNone(id, days), 'Nota de antecedentes añadida: sin antecedentes.'); return; }
    const register = t.closest?.('[data-bg-register]');
    if (register) noteOnly(register, (id) => api.backgroundRegister(id), 'Antecedentes del grupo anotados.');
  });
  // la vista de Issues quita la ventana con Cancelar o pulsando fuera: después de cada clic, si ya no
  // está, se limpia lo nuestro (sobre todo, el Escape, que si no se quedaría con la siguiente pulsación)
  root.addEventListener('click', () => setTimeout(() => { if (state && !modal()) close(); }));
};
