// El cableado de la pestaña Recurrencia (el HTML, recurrence.js): los selectores
// de buscar piden al bridge las candidatas por ese criterio y repintan la pestaña;
// «Es recurrencia» la enlaza en Remedy como hija de la padre de la candidata (el
// bridge deja la nota [RECURRENCIA]); «Sin recurrencia» deja la nota que lo dice.
// Después de enlazar o anotar, se relee la issue.
//
// deps: root · api (recurrence, linkRecurrence, addNote) · toast · current(): la issue abierta · onSaved(id)
import { recurrenceHtml, SEARCH_FIELDS } from './recurrence.js';

export const createRecurrence = ({ root, api, toast, current, onSaved }) => {
  let busy = false;
  let asked = 0;   // la última búsqueda: una respuesta que llega tarde no pisa a la siguiente
  const panel = () => root.querySelector('[data-wpanel="recurrence"]');

  const search = async (rule) => {
    const issue = current();
    if (!issue) return;
    const n = ++asked;
    try {
      const got = await api.recurrence(issue.id, rule);
      const p = panel();
      if (n !== asked || current() !== issue || !p) return;
      p.innerHTML = recurrenceHtml({ recurrence: got, related: issue.related, sisu: issue.sisu, now: new Date() });
    } catch (err) {
      (toast?.error || toast)?.(err.message);
    }
  };

  const run = async (btn, fn) => {
    if (busy) return;
    busy = true;
    btn.disabled = true;
    try {
      const message = await fn();
      await onSaved?.(current().id);
      toast?.(message);
    } catch (err) {
      btn.disabled = false;
      (toast?.error || toast)?.(err.message);
    } finally {
      busy = false;
    }
  };

  // elegir en un selector de buscar (ui/picker.js lanza «input» en su campo oculto): al cambiar el
  // criterio, su valor vuelve al de la propia issue (el bridge lo pone si no se dice)
  root.addEventListener('input', (e) => {
    const name = e.target?.name;
    if (name !== SEARCH_FIELDS.by && name !== SEARCH_FIELDS.value) return;
    const box = e.target.closest('.iss-recur-search');
    const by = box.querySelector(`[name="${SEARCH_FIELDS.by}"]`).value;
    search({ by, value: name === SEARCH_FIELDS.by ? '' : e.target.value });
  });
  root.addEventListener('click', (e) => {
    const issue = current();
    if (!issue) return undefined;
    if (e.target.closest?.('[data-recur-reset]')) return search({ by: '', value: '' });
    const link = e.target.closest?.('[data-recur-link]');
    if (link) {
      return run(link, async () => {
        const r = await api.linkRecurrence(issue.id, link.dataset.recurLink);
        return r.warning || `Enlazada en Remedy como recurrencia de ${r.parent}.`;
      });
    }
    const none = e.target.closest?.('[data-recur-none]');
    if (none) {
      return run(none, async () => {
        const r = await api.addNote(issue.id, none.title, { visibility: 'internal', tag: 'RECURRENCIA' });
        return r.warning || 'Nota de recurrencia añadida: sin recurrencia.';
      });
    }
    return undefined;
  });
};
