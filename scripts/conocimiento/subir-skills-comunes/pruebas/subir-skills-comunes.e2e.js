import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lanzar } from './ayudantes.js';
import { E2E } from './constantes.js';

test('sube las skills pedidas, con sus ficheros de cero', E2E, (t) => {
  const { status, stdout, stderr, tablas } = lanzar(t, { argumentos: ['knowledge-audit'], tablas: { skills: [{ id: 'knowledge-audit', label: 'Vieja', scope: null }], skill_files: [{ id: 1, skill_id: 'knowledge-audit', path: 'viejo.md', content: 'viejo' }, { id: 2, skill_id: 'otra', path: 'SKILL.md', content: 'otra' }] } });
  assert.deepEqual([status, stderr, stdout], [0, '', '✓ knowledge-audit publicada (4 ficheros)\n']);
  assert.deepEqual(tablas.skills.map(({ id, label, scope }) => [id, label, scope]), [['knowledge-audit', 'Auditar conocimiento', null]]);
  assert.deepEqual(tablas.skill_files.map(({ skill_id: skill, path }) => [skill, path]), [['otra', 'SKILL.md'], ['knowledge-audit', 'SKILL.md'], ['knowledge-audit', 'phases/01-inventory.md'], ['knowledge-audit', 'phases/02-evaluation.md'], ['knowledge-audit', 'phases/03-actions.md']]);
});

test('sin pedir ninguna sube todas', E2E, (t) => {
  const { status, stdout, tablas } = lanzar(t, { argumentos: [], tablas: {} });
  assert.equal(status, 0);
  assert.equal(stdout.trim().split('\n').length, tablas.skills.length);
  assert.ok(tablas.skills.some(({ id }) => id === 'jira-access'));
});

test('lo que la base rechaza lo dice y falla', E2E, (t) => {
  const { status, stdout, stderr, tablas } = lanzar(t, { argumentos: ['jira-access'], tablas: {}, clave: 'otra' });
  assert.deepEqual([status, stdout, stderr, tablas], [1, '', '✗ jira-access: Invalid API key\n', {}]);
});

test('sin la base en el entorno lo dice y no toca nada', E2E, (t) => {
  const { status, stderr } = lanzar(t, { argumentos: [], tablas: {}, clave: '' });
  assert.deepEqual([status, stderr], [1, '✗ falta SIA_SUPABASE_KEY en el entorno\n']);
});
