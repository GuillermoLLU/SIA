import test from 'node:test';
import assert from 'node:assert/strict';
import { transferForm, reassignForm, readTransfer, TEAMS, teamsFor, teamChosen } from './transfer.js';

const teams = [
  { id: 'ays-sga', name: 'AYS SOPORTE · SGA', group: 'Soporte' },
  { id: 'teleco', name: 'Teleco <red>', group: 'Otros equipos' },
];

test('dos opciones arriba: a un compañero o a otro equipo, como botones que se pulsan', () => {
  const html = transferForm('INC1');
  assert.deepEqual([...html.matchAll(/data-transfer-mode="(\w+)" aria-pressed="\w+"><i>.*?<\/i>([^<]+)<\/button>/g)].map((m) => [m[1], m[2]]),
    [['person', 'A un compañero'], ['team', 'A otro equipo']]);
  assert.match(html, /class="tr-seg" role="group" aria-label="A quién se traspasa"/);
});

test('la ventana se abre en «A un compañero»: su selector a la vista y el de equipo oculto', () => {
  const html = transferForm('INC1', { people: [{ id: 'u1', name: 'Ana <x>' }], teams });
  assert.match(html, /<h3>Traspasar la issue<\/h3><span>INC1<\/span>/);
  assert.match(html, /<input type="hidden" name="mode" value="person">/);
  assert.match(html, /data-transfer-mode="person" aria-pressed="true"/);
  assert.match(html, /data-transfer-mode="team" aria-pressed="false"/);
  assert.match(html, /data-transfer-pane="person">/);
  assert.match(html, /data-transfer-pane="team" hidden>/);
  assert.match(html, /<li role="option" data-pick-opt="u1" aria-selected="false">Ana &lt;x&gt;<\/li>/);
  assert.match(html, /type="submit"[^>]*disabled/, 'el botón empieza apagado');
});

test('abierta en «A otro equipo»: los equipos agrupados, escapados', () => {
  const html = transferForm('INC1', { teams, mode: 'team' });
  assert.match(html, /name="mode" value="team"/);
  assert.match(html, /data-transfer-pane="person" hidden>/);
  assert.match(html, /<li role="presentation" class="pick-group">Soporte<\/li><li role="option" data-pick-opt="ays-sga"/);
  assert.match(html, /class="pick-group">Otros equipos<\/li><li role="option" data-pick-opt="teleco" aria-selected="false">Teleco &lt;red&gt;/);
  assert.match(html, /Elige el equipo/);
});

test('sin compañeros que conozcan su origen: el selector apagado dice por qué', () => {
  assert.match(transferForm('INC1', { empty: 'Nadie más tiene el conocimiento de SISU' }), /data-pick-btn[^>]*disabled[^>]*>.*Nadie más tiene el conocimiento de SISU/);
  assert.match(transferForm('INC1'), /data-pick-btn[^>]*disabled[^>]*>.*No hay más personas en Issues/);
});

test('se queda en SIA o va como nota: la ventana no lleva el aviso de Remedy', () => {
  assert.doesNotMatch(transferForm('INC1', { teams }), /Aún no se envía a Remedy/);
});

test('a un compañero: hacen falta él y el motivo', () => {
  assert.deepEqual(readTransfer({ mode: 'person', to: '', comment: 'x' }), { missing: 'Compañero' });
  assert.deepEqual(readTransfer({ mode: 'person', to: 'u1', comment: '  ' }), { missing: 'Motivo' });
  assert.deepEqual(readTransfer({ mode: 'person', to: 'u1', comment: ' Lleva dos llamadas. ' }), { values: { mode: 'person', to: 'u1', comment: 'Lleva dos llamadas.' } });
  assert.deepEqual(readTransfer({ to: 'u1', comment: 'x' }).values.mode, 'person', 'sin opción, a un compañero');
});

test('a otro equipo: uno de la lista y el motivo; lo elegido para el compañero no cuenta', () => {
  assert.deepEqual(readTransfer({ mode: 'team', to: 'u1', team: '', comment: 'x' }, teams), { missing: 'Equipo' });
  assert.deepEqual(readTransfer({ mode: 'team', team: 'nope', comment: 'x' }, teams), { missing: 'Equipo' });
  assert.deepEqual(readTransfer({ mode: 'team', team: 'teleco', comment: '' }, teams), { missing: 'Motivo' });
  assert.deepEqual(readTransfer({ mode: 'team', team: 'teleco', comment: ' Red del centro caída. ' }, teams),
    { values: { mode: 'team', team: 'teleco', teamName: 'Teleco <red>', comment: 'Red del centro caída.', release: false } });
  // devolverla a la cola: solo en los equipos que lo ofrecen y si se ha marcado
  assert.equal(readTransfer({ mode: 'team', team: 'sisu', comment: 'x', release: 'on' }, TEAMS).values.release, true);
  assert.equal(readTransfer({ mode: 'team', team: 'sisu', comment: 'x' }, TEAMS).values.release, false);
  assert.equal(readTransfer({ mode: 'team', team: 'tsys', comment: 'x', release: 'on' }, TEAMS).values.release, false);
});

test('los equipos de cada issue: a SISU solo desde SGA y al revés; a Peticiones, si aún no es una', () => {
  assert.deepEqual(teamsFor({ sisu: false }).map((t) => t.id), ['sisu', 'peticion', 'tsys', 'oficina']);
  assert.deepEqual(teamsFor({ sisu: true }).map((t) => t.id), ['sga', 'peticion', 'tsys', 'oficina']);
  assert.deepEqual(teamsFor({ serviceType: 'User Service Request' }).map((t) => t.id), ['sisu', 'tsys', 'oficina']);
});

test('al elegir un equipo: su nota escrita (si no había nada o era la de otro) y lo que pasará', () => {
  const by = (id) => TEAMS.find((t) => t.id === id);
  assert.deepEqual(teamChosen(by('tsys'), ''), { comment: '@TSYS, os traspasamos esta incidencia para su revisión. Gracias', hint: by('tsys').hint, release: false });
  assert.equal(teamChosen(by('sga'), '').release, true, 'a SGA o SISU, se ofrece devolverla a la cola');
  assert.equal(teamChosen(by('oficina'), by('tsys').note).comment, '@OTN2, os traspasamos esta incidencia para su revisión. Gracias', 'la de otro equipo se cambia');
  assert.equal(teamChosen(by('oficina'), 'Lo mío').comment, 'Lo mío', 'lo escrito no se pisa');
  assert.equal(teamChosen(by('peticion'), '').comment, 'Etiquetamos este ticket como petición');
  assert.equal(teamChosen(by('sisu'), '').comment, '', 'a SISU o SGA, el motivo lo escribe el técnico');
});

test('los equipos: ids únicos, cada uno con su nombre, su grupo y lo que pasará', () => {
  assert.equal(new Set(TEAMS.map((t) => t.id)).size, TEAMS.length);
  assert.ok(TEAMS.every((t) => t.name && t.group && t.hint));
});

test('reasignar el escalado de otro: la ventana de Traspasar, solo a un compañero y sin las opciones de arriba', () => {
  const html = reassignForm('INC9', { people: [{ id: 'u2', name: 'César' }], empty: 'Nadie más tiene el conocimiento de SGA' });
  assert.match(html, /<form class="iss-act-form" data-act-form="reassign" novalidate>\s*<header><h3>Reasignar a un compañero<\/h3><span>INC9<\/span><\/header>/);
  assert.doesNotMatch(html, /tr-seg|data-transfer-mode|data-transfer-pane="team"|Equipo/);
  assert.match(html, /data-transfer-pane="person">/);
  assert.match(html, /data-pick-opt="u2"[^>]*>César</);
  assert.match(html, /type="submit"[^>]*disabled>Reasignar</);
  assert.deepEqual(readTransfer({ mode: 'person', to: 'u2', comment: ' Lo lleva él ' }), { values: { mode: 'person', to: 'u2', comment: 'Lo lleva él' } });
});
