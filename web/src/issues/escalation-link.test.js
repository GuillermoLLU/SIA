import test from 'node:test';
import assert from 'node:assert/strict';
import { escalationsHtml, escalationModalHtml, linkState, alive } from './escalation-link.js';

const has = (html, part) => assert.ok(html.includes(part), `falta: ${part}\n---\n${html}`);
const LIVE = { key: 'SISUPAC-9211', status: 'En Cartera', final: false };
const ESC = [
  { key: 'SISUPAC-9211', from: [{ id: 'INC31', status: 'PENDING' }, { id: 'INC32', status: 'ASSIGNED' }], linked: false, jira: LIVE },
  { key: 'SISUARCH-1130', from: [{ id: 'INC31', status: 'PENDING' }], linked: true, jira: { key: 'SISUARCH-1130', status: 'En Curso', final: false } },
];
const CLOSED = { key: 'SISUPAC-9809', from: [{ id: 'INC33', status: 'PENDING' }], linked: false, jira: { key: 'SISUPAC-9809', status: 'Discarded', final: true } };
const JIRA = { key: 'SISUPAC-9211', summary: 'Lentitud <packing>', status: 'En Cartera', priority: 'High', type: 'Incidencia', team: 'equipo-sisu', assignee: '', created: '2026-11-01 10:00:00', resolved: '', description: 'Va lento', comments: [{ by: 'Luis', at: '2026-11-03 09:00:00', text: 'Mirando' }], total: 1 };
const D = { escalation: ESC[0], jira: JIRA, final: false, url: 'https://jira/browse/SISUPAC-9211', editable: true, missing: [], comments: false };

test('la pestaña: cada Jira de su grupo, con su estado en Jira y las que lo llevan; vincular solo a uno vivo, de mi mesa y no vinculado', () => {
  const html = escalationsHtml({ escalations: [...ESC, CLOSED], editable: true });
  has(html, '<h4 class="iss-sub">Escalado del grupo</h4>');
  has(html, 'vincúlala a un Jira vivo en lugar de escalar otra vez.');
  has(html, 'Lo llevan <b class="iss-mono">INC31</b> (pendiente), <b class="iss-mono">INC32</b> (asignada)');
  has(html, '<span class="el-state">En Cartera</span>');
  has(html, '<span class="el-state final">Discarded · estado final</span>');
  assert.equal((html.match(/data-el-link/g) || []).length, 1, 'ni el vinculado ni el descartado');
  assert.equal((html.match(/>Ver Jira</g) || []).length, 3, 'verlos, todos');
  has(html, '<span class="el-badge">Vinculada</span>');
  assert.doesNotMatch(escalationsHtml({ escalations: ESC, editable: false }), /data-el-link/);
  assert.equal(escalationsHtml({ escalations: [] }), '');
  assert.equal(escalationsHtml({}), '');
});

test('la pestaña: todos en estado final o sin poder mirarlos en Jira, ninguno para vincular, y se dice por qué', () => {
  const done = escalationsHtml({ escalations: [CLOSED, { ...CLOSED, key: 'X-1', jira: { missing: true } }], editable: true });
  has(done, 'Los escalados de su grupo ya no están vivos (en estado final o no existen): no se vincula a ellos; si el problema sigue, escala de nuevo.');
  has(done, '<span class="el-state final">No existe en Jira</span>');
  assert.doesNotMatch(done, /data-el-link/);
  const unknown = escalationsHtml({ escalations: [{ ...ESC[0], jira: null }], editable: true });
  has(unknown, 'no se ha podido comprobar en Jira si siguen vivos');
  has(unknown, 'Sin comprobar en Jira</span>');
  assert.doesNotMatch(unknown, /data-el-link/);
  assert.deepEqual([alive(ESC[0]), alive(CLOSED), alive({ jira: null }), alive({ jira: { missing: true } })], [true, false, false, false]);
});

test('la ventana: el detalle del Jira y lo que pasará al vincular', () => {
  const html = escalationModalHtml({ issue: { id: 'INC30' }, key: 'SISUPAC-9211', d: D });
  has(html, '<h4 class="el-title">Lentitud &lt;packing&gt;</h4>');
  has(html, '<a href="https://jira/browse/SISUPAC-9211" target="_blank" rel="noopener">Abrir en Jira ↗</a>');
  has(html, '<span class="iss-esc-state">En Cartera</span>');
  has(html, '<dd>Nadie</dd>');
  has(html, 'Mirando</p>');
  has(html, 'Pasará a Pendiente de proveedor, con SISUPAC-9211 en el número de proveedor y la nota [ACTUALIZAR ESCALADO].');
  has(html, '<button type="submit" class="lab-btn primary rv-next">Vincular al escalado</button>');
  has(escalationModalHtml({ issue: { id: 'INC30' }, key: 'K-1' }), 'Mirando K-1 en Jira…');
  has(escalationModalHtml({ issue: { id: 'INC30' }, key: 'SISUPAC-9211', d: D, busy: true }), 'disabled>Vinculando…');
});

test('vincular: ya vinculada, de otra persona, sin las notas, sin el Jira, sin poder mirarlo o en estado final, no', () => {
  assert.deepEqual(linkState({ ...D, escalation: ESC[1] }), { can: false, text: 'Ya está vinculada a SISUARCH-1130.' });
  assert.equal(linkState({ ...D, editable: false }).can, false);
  assert.deepEqual(linkState({ ...D, missing: ['Análisis'] }), { can: false, text: 'Para vincularla faltan en Remedy: Análisis.' });
  assert.equal(linkState({ ...D, jira: null }).can, false, 'no existe en Jira');
  assert.deepEqual(linkState({ ...D, jira: null, jiraError: 'No se llega a Jira' }), { can: false, text: 'No se puede comprobar en Jira que siga vivo: No se llega a Jira' });
  const closed = { ...D, jira: { ...JIRA, status: 'Cerrada', resolved: '2026-12-01 10:00:00' }, final: true };
  assert.deepEqual(linkState(closed), { can: false, text: 'SISUPAC-9211 está en un estado final (Cerrada): solo se vincula a un escalado vivo. Si el problema sigue, escala de nuevo.' });
  const html = escalationModalHtml({ issue: { id: 'INC30' }, key: 'SISUPAC-9211', d: closed });
  assert.doesNotMatch(html, /type="submit"/, 'en estado final: sin el botón');
  has(html, 'solo se vincula a un escalado vivo');
  assert.match(linkState({ ...D, comments: true }).text, /y se comentará en el Jira\.$/);
  assert.doesNotMatch(escalationModalHtml({ issue: { id: 'INC30' }, key: 'SISUARCH-1130', d: { ...D, escalation: ESC[1] } }), /type="submit"/, 'ya vinculada: sin el botón');
});
