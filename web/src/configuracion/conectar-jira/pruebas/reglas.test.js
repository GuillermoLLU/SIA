import { test } from 'node:test';
import assert from 'node:assert/strict';
import { camposDeJira, datosDeJira } from '../ayudantes.js';

test('la URL de Jira sin espacios ni barras finales, y el token sin espacios; vacíos, vacíos', () => {
  assert.deepEqual([datosDeJira(' https://jira.x.com/jira// ', ' t '), datosDeJira('', ''), datosDeJira('https://x/', 'a b')], [{ baseUrl: 'https://jira.x.com/jira', token: 't' }, { baseUrl: '', token: '' }, { baseUrl: 'https://x', token: 'a b' }]);
});

test('los campos de lo guardado; sin Jira, vacíos', () => {
  assert.deepEqual([camposDeJira({ jira: { baseUrl: 'u', token: 't' } }), camposDeJira({}), camposDeJira({ jira: {} })], [{ url: 'u', token: 't' }, { url: '', token: '' }, { url: '', token: '' }]);
});
