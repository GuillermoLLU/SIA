// El cableado de la pestaña Recurrencia (el HTML, recurrence.js): «Es recurrencia»
// la enlaza en Remedy como hija de la padre de la candidata (el bridge deja la nota
// [RECURRENCIA]); «Sin recurrencia» deja la nota que lo dice. Después, se relee la issue.
//
// deps: root · api (linkRecurrence, addNote) · toast · current(): la issue abierta · onSaved(id)
export const createRecurrence = ({ root, api, toast, current, onSaved }) => {
  let busy = false;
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
  root.addEventListener('click', (e) => {
    const issue = current();
    if (!issue) return;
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
