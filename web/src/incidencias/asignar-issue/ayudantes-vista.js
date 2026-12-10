import { esc } from '../../ui/html.js';
import { peoplePicker } from '../../ui/picker.js';
import { conoceElOrigen, origenDe } from '../compartido/ayudantes-origen.js';

export const formularioHtml = ({ equipo, ocupada, issue }) => `<form class="bl-act bl-act-form" data-assign-form><h5>Asignar</h5>
    <div class="bl-act-row">${peoplePicker({ name: 'to', id: 'bl-assign-to', people: equipo.filter((p) => conoceElOrigen(p.groups, issue)), empty: `Nadie con el conocimiento de ${origenDe(issue)}` })}<button type="submit" class="lab-btn primary" ${ocupada ? 'disabled' : ''}>${ocupada ? 'Asignando…' : 'Asignar'}</button></div>
    <small class="bl-act-note">Pasará a su mesa como cogida.</small></form>`;

export const errorHtml = (error) => (error ? `<p class="bl-err" data-marca="error-de-asignar">${esc(error)}</p>` : '');
