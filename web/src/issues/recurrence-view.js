// El cableado de la pestaña Recurrencia y su ventana (el HTML, recurrence.js):
// «Buscar recurrencia» abre la ventana con los filtros del método; sus filtros
// piden al bridge las que los cumplen y la repintan sin perder las elegidas;
// «Relacionar» las relaciona en Remedy (el bridge deja la nota [RECURRENCIA]).
// «Sin recurrencia» deja la nota que lo dice. Después, se relee la issue.
// La ventana se cierra con Cancelar, pulsando fuera (la vista de Issues) o con Escape.
//
// deps: root · api (recurrence, relateRecurrence, addNote) · toast · current(): la issue abierta · onSaved(id)
import { onEscape } from '../ui/dialog.js';
import { openPicker, closePickers } from '../ui/picker.js';
import { recurrenceModalHtml, SEARCH_FIELDS } from './recurrence.js';

export const createRecurrence = ({ root, api, toast, current, onSaved }) => {
  let state = null;   // con la ventana abierta: { issue, search, picked, busy, error }
  let offEscape = null;
  let asked = 0;      // la última búsqueda: una respuesta que llega tarde no pisa a la siguiente
  const modal = () => root.querySelector('[data-recur-form]')?.closest('.iss-modal') || null;
  const paint = () => {
    const m = modal();
    if (m && state) m.innerHTML = recurrenceModalHtml(state);
  };
  const close = () => {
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
      offEscape = onEscape(() => (openPicker(root) ? closePickers(root) : close()));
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

  const relate = async () => {
    if (!state || state.busy || !state.picked.size) return;
    const { issue } = state;
    state = { ...state, busy: true, error: '' };
    paint();
    try {
      const r = await api.relateRecurrence(issue.id, [...state.picked]);
      close();
      await onSaved?.(issue.id);
      toast?.(r.warning || `Relacionadas en Remedy: la padre es ${r.parent}.`);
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
    if (!state || (name !== SEARCH_FIELDS.center && name !== SEARCH_FIELDS.module)) return;
    const { filters } = state.search;
    refilter({ ...filters, [name === SEARCH_FIELDS.center ? 'center' : 'module']: e.target.value });
  });
  root.addEventListener('change', (e) => {
    if (!state || e.target?.name !== SEARCH_FIELDS.pick) return;
    const picked = new Set(state.picked);
    if (e.target.checked) picked.add(e.target.value); else picked.delete(e.target.value);
    state = { ...state, picked, error: '' };
    paint();
  });
  root.addEventListener('submit', (e) => {
    if (!e.target.matches?.('[data-recur-form]')) return;
    e.preventDefault();
    relate();
  });
  root.addEventListener('click', (e) => {
    if (!current()) return;
    const t = e.target;
    const openBtn = t.closest?.('[data-recur-open]');
    if (openBtn) { open(openBtn); return; }
    if (t.closest?.('[data-recur-reset]')) { refilter(null); return; }
    const none = t.closest?.('[data-recur-none]');
    if (none) noRecurrence(none);
  });
  // la vista de Issues quita la ventana con Cancelar o pulsando fuera: después de cada clic, si ya no
  // está, se limpia lo nuestro (sobre todo, el Escape, que si no se quedaría con la siguiente pulsación)
  root.addEventListener('click', () => setTimeout(() => { if (state && !modal()) close(); }));
};
