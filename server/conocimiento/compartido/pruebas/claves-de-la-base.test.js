import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cambiarClave, crearClave, quitarClave } from '../claves-de-la-base.js';
import { baseDeClavesFalsa, baseQueRechaza } from './ayudantes.js';
import { CONEXION, SIN_PERMISO, SOLO_LAB, SOLO_LINKS, UUID } from './constantes.js';

test('crearClave da de alta con la clave del dueño una clave nueva, sin ser dueña, con su nombre y sus permisos, y la devuelve', async (t) => {
  const base = baseDeClavesFalsa(t);
  const clave = await crearClave(CONEXION, { name: 'SIA · ana@sia.test', perms: SOLO_LINKS });
  assert.match(clave, UUID);
  assert.deepEqual(base.claves(), [{ key: clave, name: 'SIA · ana@sia.test', owner: false, perms: SOLO_LINKS }]);
});

test('crearClave da una clave distinta cada vez', async (t) => {
  baseDeClavesFalsa(t);
  assert.notEqual(await crearClave(CONEXION, { name: 'SIA · ana@sia.test', perms: SOLO_LINKS }), await crearClave(CONEXION, { name: 'SIA · ana@sia.test', perms: SOLO_LINKS }));
});

test('cambiarClave pone al día el nombre y los permisos de la que existe y dice true; solo de esa', async (t) => {
  const base = baseDeClavesFalsa(t, [{ key: 'k-ana', name: 'SIA · ana@sia.test', owner: false, perms: SOLO_LINKS }, { key: 'k-luis', name: 'SIA · luis@sia.test', owner: false, perms: SOLO_LINKS }]);
  assert.equal(await cambiarClave(CONEXION, 'k-ana', { name: 'SIA · ana@otra.test', perms: SOLO_LAB }), true);
  assert.deepEqual(base.claves(), [{ key: 'k-ana', name: 'SIA · ana@otra.test', owner: false, perms: SOLO_LAB }, { key: 'k-luis', name: 'SIA · luis@sia.test', owner: false, perms: SOLO_LINKS }]);
});

test('cambiarClave de una que ya no está en la base dice false sin tocar nada', async (t) => {
  const base = baseDeClavesFalsa(t, [{ key: 'k-luis', name: 'SIA · luis@sia.test', owner: false, perms: SOLO_LINKS }]);
  assert.equal(await cambiarClave(CONEXION, 'k-ana', { name: 'SIA · ana@sia.test', perms: SOLO_LAB }), false);
  assert.deepEqual(base.claves(), [{ key: 'k-luis', name: 'SIA · luis@sia.test', owner: false, perms: SOLO_LINKS }]);
});

test('quitarClave quita de la base esa clave y ninguna otra', async (t) => {
  const base = baseDeClavesFalsa(t, [{ key: 'k-ana', name: 'SIA · ana@sia.test', owner: false, perms: SOLO_LINKS }, { key: 'k-luis', name: 'SIA · luis@sia.test', owner: false, perms: SOLO_LINKS }]);
  await quitarClave(CONEXION, 'k-ana');
  assert.deepEqual(base.claves(), [{ key: 'k-luis', name: 'SIA · luis@sia.test', owner: false, perms: SOLO_LINKS }]);
});

test('si la base no deja gestionar claves, crear, cambiar y quitar fallan con su motivo', async (t) => {
  baseQueRechaza(t);
  await assert.rejects(crearClave(CONEXION, { name: 'SIA · ana@sia.test', perms: SOLO_LINKS }), { message: SIN_PERMISO });
  await assert.rejects(cambiarClave(CONEXION, 'k-ana', { name: 'SIA · ana@sia.test', perms: SOLO_LINKS }), { message: SIN_PERMISO });
  await assert.rejects(quitarClave(CONEXION, 'k-ana'), { message: SIN_PERMISO });
});
