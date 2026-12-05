import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { BASE_E2E, GESTORA, SOLO_LAB, SOLO_LINKS } from '../../compartido/pruebas/constantes.js';
import { ALTA } from './constantes.js';

test('al dar de alta a alguien, cambiarle las vistas o quitarle el acceso, su clave de poder sigue a sus vistas en la base y en la instancia', E2E, async (t) => {
  const { pedir, token, estado } = await abrirBridge(t, GESTORA, { base: BASE_E2E });
  const { status, body: { user, warning } } = await pedir('/users', { token, metodo: 'POST', cuerpo: ALTA });
  assert.deepEqual([status, warning], [200, undefined]);
  const [{ power_key: clave }] = estado().personas;
  assert.deepEqual(estado(), { personas: [{ user_id: user.id, base_id: BASE_E2E.id, power_key: clave }], base: [{ key: clave, name: 'SIA · ana@sia.test', owner: false, perms: SOLO_LINKS }] });
  assert.deepEqual(await pedir(`/users/${user.id}`, { token, metodo: 'PUT', cuerpo: { views: ['lab'] } }), { status: 200, body: { ok: true } });
  assert.deepEqual(estado(), { personas: [{ user_id: user.id, base_id: BASE_E2E.id, power_key: clave }], base: [{ key: clave, name: 'SIA · ana@sia.test', owner: false, perms: SOLO_LAB }] });
  assert.deepEqual(await pedir(`/users/${user.id}`, { token, metodo: 'PUT', cuerpo: { active: false } }), { status: 200, body: { ok: true } });
  assert.deepEqual(estado(), { personas: [], base: [] });
});
