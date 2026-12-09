import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loQueAbreLaBase, tocaRevisar } from '../ayudantes.js';
import { CON_LAB, CON_TODO, CON_TODOS_LOS_PERMISOS, NADA, SIN_CLAVE, SIN_NADA } from './constantes.js';

test('lo que abre la base: la vista de la persona y su clave; con base sin clave, solo ver enlaces; sin base, nada', () => {
  assert.deepEqual([loQueAbreLaBase(CON_TODO, CON_TODOS_LOS_PERMISOS), loQueAbreLaBase(CON_TODO, CON_LAB), loQueAbreLaBase(CON_TODO, SIN_CLAVE), loQueAbreLaBase(CON_TODO, null), loQueAbreLaBase(SIN_NADA, CON_TODOS_LOS_PERMISOS)], [
    { lab: true, admin: true, links: true, linksEdit: true }, { lab: true, admin: false, links: true, linksEdit: false }, { lab: false, admin: false, links: true, linksEdit: false }, NADA, NADA,
  ]);
});

test('se revisa si no está bloqueada y han pasado 10 s desde la última vez', () => {
  assert.deepEqual([tocaRevisar(false, 20_000, 10_000), tocaRevisar(false, 19_999, 10_000), tocaRevisar(true, 99_000, 0), tocaRevisar(false, 0, 0)], [true, false, false, false]);
});

