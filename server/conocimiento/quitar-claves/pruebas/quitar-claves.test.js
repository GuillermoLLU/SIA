import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearQuitarClaves } from '../quitar-claves.js';
import { baseDeClavesFalsa, baseQueRechaza, plataformaFalsa } from '../../compartido/pruebas/ayudantes.js';
import { ACCESO, ANA, JWT, LUIS, SIN_PERMISO, SOLO_LINKS } from '../../compartido/pruebas/constantes.js';

test('le quita su clave de la base y de la instancia aunque siga teniendo vistas de la base', async (t) => {
  const plataforma = plataformaFalsa({ personas: [ANA], claves: [{ user_id: ANA.id, base_id: ACCESO.id, power_key: 'k-ana' }] });
  const base = baseDeClavesFalsa(t, [{ key: 'k-ana', name: 'SIA · ana@sia.test', owner: false, perms: SOLO_LINKS }]);
  assert.deepEqual(await crearQuitarClaves(plataforma)(JWT, ANA.id), []);
  assert.deepEqual([base.claves(), plataforma.claves], [[], []]);
  assert.deepEqual(plataforma.llamadas.at(-1), [JWT, 'platform_set_person_key', { p_user: ANA.id, p_base: ACCESO.id, p_power_key: null }]);
});

test('solo quita las de esa persona', async (t) => {
  const plataforma = plataformaFalsa({ claves: [{ user_id: ANA.id, base_id: ACCESO.id, power_key: 'k-ana' }, { user_id: LUIS.id, base_id: ACCESO.id, power_key: 'k-luis' }] });
  const base = baseDeClavesFalsa(t, [{ key: 'k-ana', name: 'SIA · ana@sia.test', owner: false, perms: SOLO_LINKS }, { key: 'k-luis', name: 'SIA · luis@sia.test', owner: false, perms: SOLO_LINKS }]);
  await crearQuitarClaves(plataforma)(JWT, ANA.id);
  assert.deepEqual(base.claves(), [{ key: 'k-luis', name: 'SIA · luis@sia.test', owner: false, perms: SOLO_LINKS }]);
  assert.deepEqual(plataforma.claves, [{ user_id: LUIS.id, base_id: ACCESO.id, power_key: 'k-luis' }]);
});

test('sin claves no toca ninguna base', async (t) => {
  const plataforma = plataformaFalsa();
  const base = baseDeClavesFalsa(t);
  assert.deepEqual(await crearQuitarClaves(plataforma)(JWT, ANA.id), []);
  assert.deepEqual(base.peticiones, []);
});

test('la clave de una base que ya no está solo se olvida en la instancia', async (t) => {
  const plataforma = plataformaFalsa({ conexiones: [], claves: [{ user_id: ANA.id, base_id: 'base-retirada', power_key: 'k-vieja' }] });
  const base = baseDeClavesFalsa(t);
  assert.deepEqual(await crearQuitarClaves(plataforma)(JWT, ANA.id), []);
  assert.deepEqual([base.peticiones, plataforma.claves], [[], []]);
});

test('si la base no deja quitarla, devuelve el motivo y la instancia la conserva para quitarla más tarde', async (t) => {
  const plataforma = plataformaFalsa({ claves: [{ user_id: ANA.id, base_id: ACCESO.id, power_key: 'k-ana' }] });
  baseQueRechaza(t);
  assert.deepEqual(await crearQuitarClaves(plataforma)(JWT, ANA.id), [SIN_PERMISO]);
  assert.deepEqual(plataforma.claves, [{ user_id: ANA.id, base_id: ACCESO.id, power_key: 'k-ana' }]);
});
