// El cableado de la pestaña Recurrencia y su ventana (el HTML, recurrence.js):
// «Buscar recurrencia» abre la ventana con el criterio del método; sus filtros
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

  const search = async (rule) => {
    const issue = current();
    if (!issue) return null;
    const n = ++asked;
    const got = await api.recurrence(issue.id, rule);
    return n === asked && current() === issue ? got : null;
  };

  const open = async (btn) => {
    btn.disabled = true;
    try {
      const issue = current();
      const got = await search({ by: '', value: '' });
      if (!got) return;
      state = { issue, search: got, picked: new Set(), busy: false, error: '' };
      root.insertAdjacentHTML('beforeend', `<div class="iss-modal">${recurrenceModalHtml(state)}</div>`);
      offEscape = onEscape(() => (openPicker(root) ? closePickers(root) : close()));
    } catch (err) {
      (toast?.error || toast)?.(err.message);
    } finally {
      btn.disabled = false;
    }
  };

  const refilter = async (rule) => {
    try {
      const got = await search(rule);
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

  // los filtros (ui/picker.js lanza «input» en su campo oculto): al cambiar el criterio, su valor vuelve
  // al de la propia issue (el bridge lo pone si no se dice); las casillas, a lo elegido
  root.addEventListener('input', (e) => {
    const name = e.target?.name;
    if (!state) return;
    if (name === SEARCH_FIELDS.by) refilter({ by: e.target.value, value: '' });
    else if (name === SEARCH_FIELDS.value) refilter({ by: state.search.by, value: e.target.value });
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
    if (t.closest?.('[data-recur-reset]')) { refilter({ by: '', value: '' }); return; }
    const none = t.closest?.('[data-recur-none]');
    if (none) noRecurrence(none);
  });
  // la vista de Issues quita la ventana con Cancelar o pulsando fuera: después de cada clic, si ya no
  // está, se limpia lo nuestro (sobre todo, el Escape, que si no se quedaría con la siguiente pulsación)
  root.addEventListener('click', () => setTimeout(() => { if (state && !modal()) close(); }));
};
