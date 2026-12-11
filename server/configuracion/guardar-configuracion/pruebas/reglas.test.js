import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cambiaElSandbox, cambiosDe, cleanGithub } from '../ayudantes.js';

test('las claves de GitHub: con token, nombre por defecto, tope de 20, id y nombre acotados y en texto, y la activa tiene que existir', () => {
  assert.deepEqual(cleanGithub({ keys: [{ token: ' t1 ' }, { id: 'w', name: ' Trabajo ', token: 't2' }, { token: '' }, { token: 5 }, null], activeId: 'w' }),
    { keys: [{ id: 'gh1', name: 'Clave 1', token: 't1' }, { id: 'w', name: 'Trabajo', token: 't2' }], activeId: 'w' });
  assert.deepEqual([cleanGithub({ keys: [{ token: 't' }], activeId: 'nope' }).activeId, cleanGithub({ keys: Array.from({ length: 25 }, () => ({ token: 't' })) }).keys.length, cleanGithub(null), cleanGithub({ keys: 'x' })],
    [null, 20, { keys: [], activeId: null }, { keys: [], activeId: null }]);
  assert.deepEqual(cleanGithub({ keys: [{ id: 5, name: 7, token: 't' }] }).keys, [{ id: '5', name: '7', token: 't' }]);
  assert.deepEqual(cleanGithub({ keys: [{ id: 'i'.repeat(50), name: 'N'.repeat(30), token: 't' }, { id: 'j'.repeat(40), name: 'M'.repeat(24), token: 'u' }] }).keys.map((k) => [k.id.length, k.name.length]), [[40, 24], [40, 24]]);
});

test('lo que se guarda: solo lo que viene, saneado; de Snowflake solo el usuario, con el rol y el warehouse de antes', () => {
  assert.deepEqual([cambiosDe({}, undefined), cambiosDe({ jira: { baseUrl: ' j ' }, theme: { id: 'dark' } }, undefined), cambiosDe({ snowflake: { user: ' luis ', role: 'R_NUEVO' } }, { role: 'R_OTRO', warehouse: 'WH_OTRO' }), cambiosDe({ snowflake: null }, undefined), cambiosDe({ github: { keys: [] } }, undefined)], [
    {}, { jira: { baseUrl: 'j', token: '' } }, { snowflake: { user: 'luis', role: 'R_OTRO', warehouse: 'WH_OTRO' } }, { snowflake: { user: '', role: 'R_SGA_USERS', warehouse: 'COMMON_USERS_WH' } }, { github: { keys: [], activeId: null } },
  ]);
});

test('Remedy y el sandbox, saneados; si lo que llega enciende o apaga el sandbox frente a lo guardado', () => {
  assert.deepEqual(cambiosDe({ remedy: { baseUrl: 'http://r/', user: ' ana ', password: 'p' }, sandbox: { on: true } }, undefined), { remedy: { baseUrl: 'http://r', user: 'ana', password: 'p' }, sandbox: { on: true } });
  assert.deepEqual([cambiaElSandbox({ sandbox: { on: true } }, { on: false }), cambiaElSandbox({ sandbox: { on: true } }, undefined), cambiaElSandbox({ sandbox: { on: false } }, undefined), cambiaElSandbox({ sandbox: { on: true } }, { on: true }), cambiaElSandbox({}, { on: true })], [true, true, false, false, false]);
});
