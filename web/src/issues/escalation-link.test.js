import test from 'node:test';
import assert from 'node:assert/strict';
import { escalationsHtml, escalationModalHtml, linkState } from './escalation-link.js';

const has = (html, part) => assert.ok(html.includes(part), `falta: ${part}\n---\n${html}`);
const ESC = [{ key: 'SISUPAC-9211', from: [{ id: 'INC31', status: 'PENDING' }, { id: 'INC32', status: 'ASSIGNED' }], linked: false }, { key: 'SISUARCH-1130', from: [{ id: 'INC31', status: 'PENDING' }], linked: true }];
const JIRA = { key: 'SISUPAC-9211', summary: 'Lentitud <packing>', status: 'En Cartera', priority: 'High', type: 'Incidencia', team: 'equipo-sisu', assignee: '', created: '2026-11-01 10:00:00', resolved: '', description: 'Va lento', comments: [{ by: 'Luis', at: '2026-11-03 09:00:00', text: 'Mirando' }], total: 1 };
const D = { escalation: ESC[0], jira: JIRA, url: 'https://jira/browse/SISUPAC-9211', editable: true, missing: [], comments: false };

test('la pestaña: cada Jira de su grupo, con las que lo llevan; vincular solo si es de mi mesa y no lo está ya', () => {
  const html = escalationsHtml({ escalations: ESC, editable: true });
  has(html, '<h4 class="iss-sub">Escalado del grupo</h4>');
  has(html, 'Lo llevan <b class="iss-mono">INC31</b> (pendiente), <b class="iss-mono">INC32</b> (asignada)');
  assert.equal((html.match(/data-el-link/g) || []).length, 1, 'el vinculado, sin «Vincular»');
  assert.equal((html.match(/>Ver Jira</g) || []).length, 2);
  has(html, '<span class="el-badge">Vinculada</span>');
  assert.doesNotMatch(escalationsHtml({ escalations: ESC, editable: false }), /data-el-link/);
  assert.equal(escalationsHtml({ escalations: [] }), '');
  assert.equal(escalationsHtml({}), '');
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

test('vincular: ya vinculada, de otra persona, sin las notas o sin el Jira, no; con el Sandbox, también el comentario', () => {
  assert.deepEqual(linkState({ ...D, escalation: ESC[1] }), { can: false, text: 'Ya está vinculada a SISUARCH-1130.' });
  assert.equal(linkState({ ...D, editable: false }).can, false);
  assert.deepEqual(linkState({ ...D, missing: ['Análisis'] }), { can: false, text: 'Para vincularla faltan en Remedy: Análisis.' });
  assert.equal(linkState({ ...D, jira: null }).can, false, 'no existe en Jira');
  assert.equal(linkState({ ...D, jira: null, jiraError: 'No se llega a Jira' }).can, true, 'Jira no responde: se puede igual');
  assert.match(linkState({ ...D, comments: true }).text, /y se comentará en el Jira\.$/);
  const gone = escalationModalHtml({ issue: { id: 'INC30' }, key: 'SISUPAC-9211', d: { ...D, jira: null, jiraError: 'SISUPAC-9211 no existe en Jira (o no se puede ver).' } });
  has(gone, 'SISUPAC-9211 no existe en Jira (o no se puede ver).');
  assert.doesNotMatch(escalationModalHtml({ issue: { id: 'INC30' }, key: 'SISUARCH-1130', d: { ...D, escalation: ESC[1] } }), /type="submit"/, 'ya vinculada: sin el botón');
});
