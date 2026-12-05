import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { fotoCon, issue, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { ANA, QUIEN, TOMADA } from '../../compartido/pruebas/constantes.js';
import { rutaVerBacklog } from '../rutas.js';

test('la cola del equipo de sus orígenes, en el orden de la regla pedida y en breve', async (t) => {
  const foto = fotoCon(t, [issue('INC1'), issue('INC2', { prio: true }), issue('INC3', { priority: 'CRITICAL' }), issue('INC4', { sisu: true }), issue('INC5', { assignee: 'X' })]);
  const platform = plataformaFalsa({ platform_issue_claims: [{ issue_id: 'INC1', user_id: 'otra' }], platform_list_rules: [{ id: 'r-sev', name: 'Criticidad', criteria: ['severity'], builtin: false }] });
  const url = await servirComo(t, rutaVerBacklog({ foto, platform }), { ...QUIEN, user: { ...ANA, groups: ['SGA'] } });
  const { status, body } = await pedir(`${url}/?rule=r-sev`, 'GET');
  assert.deepEqual([status, body.taken, body.rule, body.rules, body.issues.map(({ id, notes }) => [id, notes])], [200, TOMADA, 'r-sev', [{ id: 'basic', label: 'Regla básica' }, { id: 'r-sev', label: 'Criticidad' }], [['INC3', undefined], ['INC2', undefined]]]);
  assert.deepEqual(platform.llamadas, [['jwt-de-ana', 'platform_issue_claims', undefined], ['jwt-de-ana', 'platform_list_rules', undefined]]);
});

test('sin regla, o una que ya no existe, la básica', async (t) => {
  const url = await servirComo(t, rutaVerBacklog({ foto: fotoCon(t, [issue('INC1'), issue('INC2', { prio: true })]), platform: plataformaFalsa({ platform_issue_claims: [], platform_list_rules: [] }) }));
  assert.deepEqual([(await pedir(url, 'GET')).body.rule, (await pedir(`${url}/?rule=nope`, 'GET')).body.issues.map(({ id }) => id)], ['basic', ['INC2', 'INC1']]);
});

test('si la base no responde, lo dice', async (t) => {
  const url = await servirComo(t, rutaVerBacklog({ foto: fotoCon(t, []), platform: plataformaFalsa({ platform_issue_claims: () => Promise.reject(Object.assign(new Error('Sin conexión.'), { status: 503 })), platform_list_rules: [] }) }));
  assert.deepEqual(await pedir(url, 'GET'), { status: 503, body: { error: 'Sin conexión.' } });
});
