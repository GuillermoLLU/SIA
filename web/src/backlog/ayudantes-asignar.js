import { peoplePicker } from '../ui/picker.js';
import { knowsOrigin, originOf } from '../issues/origin.js';

export const assignHtml = ({ people, busy, issue }) => `<form class="bl-act bl-act-form" data-assign-form><h5>Asignar</h5>
    <div class="bl-act-row">${peoplePicker({ name: 'to', id: 'bl-assign-to', people: people.filter((p) => knowsOrigin(p.groups, issue)), empty: `Nadie con el conocimiento de ${originOf(issue)}` })}<button type="submit" class="lab-btn primary" ${busy ? 'disabled' : ''}>${busy ? 'Asignando…' : 'Asignar'}</button></div>
    <small class="bl-act-note">Pasará a su mesa como cogida.</small></form>`;
