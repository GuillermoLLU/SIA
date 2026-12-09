import { test } from 'node:test';
import assert from 'node:assert/strict';
import { usuarioDe } from '../ayudantes.js';

test('el usuario de Snowflake guardado; sin él, vacío', () => {
  assert.deepEqual([usuarioDe({ snowflake: { user: 'ANA@EXT' } }), usuarioDe({}), usuarioDe({ snowflake: {} })], ['ANA@EXT', '', '']);
});
