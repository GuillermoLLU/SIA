// Traspasar una issue (dominio y su ventana, sin E/S; el cableado, issues-view.js).
// Una sola ventana con dos opciones arriba que cambian el formulario en el sitio:
//  · a un compañero de Issues que conozca su origen: se queda en SIA (la base la
//    mueve y Seguimiento lo pinta como un movimiento);
//  · a otro equipo (TEAMS): el bridge lo cambia en Remedy (server/issues/team-transfer.js) y deja su nota, que
//    viene escrita con la de cada equipo y se puede retocar; sale de la mesa.
// El motivo (o la nota) es el mismo campo en las dos y se conserva al cambiar de opción.
import { esc, svg } from '../ui/html.js';
import { pickerHtml, peoplePicker } from '../ui/picker.js';

const PERSON = svg('<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>', { hidden: true });
const TEAM = svg('<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>', { hidden: true });
const MODES = {
  person: { label: 'A un compañero', icon: PERSON },
  team: { label: 'A otro equipo', icon: TEAM },
};
const modeOf = (m) => (m === 'team' ? 'team' : 'person');

// Los equipos a los que se traspasa (los mismos que server/issues/team-transfer.js): con la nota que trae escrita
// (note; sin ella, el motivo, que queda como nota interna «Traspasada a …»), cuándo se ofrece y qué pasa con ella (hint).
export const TEAMS = [
  { id: 'sisu', name: 'AYS SOPORTE - SISU', group: 'Soporte', note: '', hint: 'Pasa a origen SISU (etiqueta SISUINC en Remedy) y sigue siendo tuya, salvo que la devuelvas a la cola. El motivo queda como nota interna.', only: (i) => !i.sisu, release: true },
  { id: 'sga', name: 'AYS SOPORTE - SGA', group: 'Soporte', note: '', hint: 'Pasa a origen SGA (sin la etiqueta SISUINC en Remedy) y sigue siendo tuya, salvo que la devuelvas a la cola. El motivo queda como nota interna.', only: (i) => !!i.sisu, release: true },
  { id: 'peticion', name: 'Peticiones', group: 'Otros equipos', note: 'Etiquetamos este ticket como petición', hint: 'El ticket pasa a petición del servicio y sale de nuestra cola. La nota queda como [ACT] interna.', only: (i) => i.serviceType !== 'User Service Request' },
  { id: 'tsys', name: 'T-Systems', group: 'Otros equipos', note: '@TSYS, os traspasamos esta incidencia para su revisión. Gracias', hint: 'Incidencias de CD1, RBS o talleres que no sean devoluciones ni repairs. Se etiqueta TSYS en Remedy y sale de la cola. La nota queda interna.', only: () => true },
  { id: 'oficina', name: 'Oficina técnica', group: 'Otros equipos', note: '@OTN2, os traspasamos esta incidencia para su revisión. Gracias', hint: 'Incidencias sobre PCs o que requieren revisión de los ITs. Pasa al grupo AYS OFICINA TECNICA - CD2, Asignada, y sale de la cola. La nota queda interna.', only: () => true },
];
// Los que valen para esta issue (a SISU solo desde SGA y al revés; a Peticiones, si aún no es una)
export const teamsFor = (issue) => TEAMS.filter((t) => t.only(issue || {}));

// Los equipos en el selector, agrupados en el orden en que vienen
const teamGroups = (teams) => [...new Set(teams.map((t) => t.group))]
  .map((g) => ({ label: g, options: teams.filter((t) => t.group === g).map((t) => ({ value: t.id, label: t.name })) }));

// La ventana. people: los compañeros que conocen su origen; empty: lo que dice el
// selector sin nadie; teams: los equipos; mode: la opción con la que se abre.
// act, title, ok y modes: para usarla también al reasignar (reassignForm), con una sola opción y sin
// las de arriba.
export const transferForm = (issueId, { people = [], empty = '', teams = [], mode = 'person', act = 'transfer', title = 'Traspasar la issue', ok = 'Traspasar', modes = Object.keys(MODES) } = {}) => {
  const on = modeOf(mode);
  const pane = (m, html) => (modes.includes(m) ? `<div class="iss-field" data-transfer-pane="${m}"${m === on ? '' : ' hidden'}>${html}</div>` : '');
  return `<form class="iss-act-form" data-act-form="${act}" novalidate>
    <header><h3>${title}</h3><span>${esc(issueId)}</span></header>
    <input type="hidden" name="mode" value="${on}">
    ${modes.length > 1 ? `<div class="tr-seg" role="group" aria-label="A quién se traspasa">${modes.map((m) => `<button type="button" data-transfer-mode="${m}" aria-pressed="${m === on}"><i>${MODES[m].icon}</i>${MODES[m].label}</button>`).join('')}</div>` : ''}
    ${pane('person', `<span>Compañero</span>${peoplePicker({ id: 'iss-f-to', name: 'to', people, empty: empty || 'No hay más personas en Issues' })}`)}
    ${pane('team', `<span>Equipo</span>${pickerHtml({ id: 'iss-f-team', name: 'team', placeholder: 'Elige el equipo', groups: teamGroups(teams) })}`)}
    <label class="iss-field" for="iss-f-comment"><span>Motivo o nota</span><textarea id="iss-f-comment" name="comment" rows="5"></textarea><small data-team-hint hidden></small></label>
    <label class="iss-check" data-team-release hidden><input type="checkbox" name="release" /><span>Devolverla a la cola (Asignada y sin responsable)</span></label>
    <p class="iss-act-err" hidden></p>
    <footer><button type="button" class="lab-btn" data-act-cancel>Cancelar</button><button type="submit" class="lab-btn primary" disabled>${ok}</button></footer>
  </form>`;
};

// Reasignar el escalado de otro compañero, desde el seguimiento del equipo (#136): la ventana de
// Traspasar, solo a un compañero. De momento, de prueba: no se mueve (issues-view.js).
export const reassignForm = (issueId, { people = [], empty = '' } = {}) => transferForm(issueId, { people, empty, act: 'reassign', title: 'Reasignar a un compañero', ok: 'Reasignar', modes: ['person'] });

// Lo escrito → los valores según la opción, o lo primero que falta:
//   { values: { mode: 'person', to, comment } }
//   { values: { mode: 'team', team, teamName, comment } }
//   { missing: 'Compañero' | 'Equipo' | 'Motivo' }
export const readTransfer = (raw, teams = []) => {
  const mode = modeOf(raw.mode);
  const comment = String(raw.comment ?? '').trim();
  if (mode === 'person') {
    const to = String(raw.to ?? '').trim();
    if (!to) return { missing: 'Compañero' };
    if (!comment) return { missing: 'Motivo' };
    return { values: { mode, to, comment } };
  }
  const team = teams.find((t) => t.id === raw.team);
  if (!team) return { missing: 'Equipo' };
  if (!comment) return { missing: 'Motivo' };
  return { values: { mode, team: team.id, teamName: team.name, comment, release: !!team.release && raw.release === 'on' } };
};

// Al elegir un equipo: la nota que trae escrita (si lo escrito está vacío o es la de otro equipo) y lo que pasará
export const teamChosen = (team, written) => ({
  comment: !String(written ?? '').trim() || TEAMS.some((t) => t.note && t.note === written) ? (team?.note ?? written) : written,
  hint: team?.hint ?? '',
  release: !!team?.release,   // si se ofrece devolverla a la cola
});
