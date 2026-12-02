import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { BASE_E2E, GESTORA, SOLO_LINKS } from '../../compartido/pruebas/constantes.js';
import { AJENAS, BASE_CON_SOBRANTES, GESTORA_CON_ENLACES, ROL } from './constantes.js';

test('al cambiar un rol, las claves de todo el equipo quedan al día y salen de la base las de SIA que nadie tiene', E2E, async (t) => {
  const { pedir, token, estado } = await abrirBridge(t, { ...GESTORA, ...GESTORA_CON_ENLACES }, { base: { ...BASE_E2E, ...BASE_CON_SOBRANTES }, roles: [{ id: ROL, name: 'Agente', views: [], rule: null }] });
  assert.deepEqual(await pedir(`/users/roles/${ROL}`, { token, metodo: 'PUT', cuerpo: { name: 'Agente', views: ['chat'] } }), { status: 200, body: { ok: true } });
  const [{ power_key: clave }] = estado().personas;
  assert.deepEqual(estado(), { personas: [{ user_id: GESTORA.id, base_id: BASE_E2E.id, power_key: clave }], base: [...AJENAS, { key: clave, name: 'SIA · e2e@sia.test', owner: false, perms: SOLO_LINKS }] });
});
