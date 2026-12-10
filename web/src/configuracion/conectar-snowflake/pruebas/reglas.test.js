import { test } from 'node:test';
import assert from 'node:assert/strict';
import { demasiadoLargo, usuarioDe } from '../ayudantes.js';

test('el usuario de Snowflake guardado; sin él, vacío', () => {
  assert.deepEqual([usuarioDe({ snowflake: { user: 'ANA@EXT' } }), usuarioDe({}), usuarioDe({ snowflake: {} })], ['ANA@EXT', '', '']);
});

test('el usuario admite como mucho 200 caracteres, sin contar los espacios de los lados', () => {
  assert.deepEqual([demasiadoLargo(''), demasiadoLargo('a'.repeat(200)), demasiadoLargo('a'.repeat(201)), demasiadoLargo(`  ${'a'.repeat(200)}  `)], [false, false, true, false]);
});
