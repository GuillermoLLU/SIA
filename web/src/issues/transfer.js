import { esc } from '../ui/html.js';
import { peoplePicker } from '../ui/picker.js';

export const reassignForm = (issueId, { people = [], empty = '' } = {}) => `<form class="iss-act-form" data-act-form="reassign" novalidate>
    <header><h3>Reasignar a un compañero</h3><span>${esc(issueId)}</span></header>
    <input type="hidden" name="mode" value="person">
    <div class="iss-field" data-transfer-pane="person"><span>Compañero</span>${peoplePicker({ id: 'iss-f-to', name: 'to', people, empty: empty || 'No hay más personas en Issues' })}</div>
    <label class="iss-field" for="iss-f-comment"><span>Motivo</span><textarea id="iss-f-comment" name="comment" rows="5"></textarea></label>
    <p class="iss-act-err" hidden></p>
    <footer><button type="button" class="lab-btn" data-act-cancel>Cancelar</button><button type="submit" class="lab-btn primary" disabled>Reasignar</button></footer>
  </form>`;

export const readReassign = (raw) => {
  const to = String(raw.to ?? '').trim();
  const comment = String(raw.comment ?? '').trim();
  if (!to) return { missing: 'Compañero' };
  if (!comment) return { missing: 'Motivo' };
  return { values: { to, comment } };
};
