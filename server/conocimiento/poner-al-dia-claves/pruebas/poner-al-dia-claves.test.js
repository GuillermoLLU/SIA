import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearPonerAlDiaClaves } from '../poner-al-dia-claves.js';
import { baseDeClavesFalsa, baseQueRechaza, plataformaFalsa } from '../../compartido/pruebas/ayudantes.js';
import { ACCESO, ANA, JWT, LUIS, SIN_PERMISO, SOLO_LAB, SOLO_LINKS } from '../../compartido/pruebas/constantes.js';
import { SIN_VISTAS_DE_LA_BASE } from './constantes.js';

test('a quien tiene vistas de la base le crea su clave con esos permisos y la guarda en la instancia', async (t) => {
  const plataforma = plataformaFalsa({ personas: [LUIS, ANA] });
  const base = baseDeClavesFalsa(t);
  assert.deepEqual(await crearPonerAlDiaClaves(plataforma)(JWT, ANA.id), []);
  const [clave] = base.claves();
  assert.deepEqual(base.claves(), [{ key: clave.key, name: 'SIA · ana@sia.test', owner: false, perms: SOLO_LINKS }]);
  assert.deepEqual(plataforma.claves, [{ user_id: ANA.id, base_id: ACCESO.id, power_key: clave.key }]);
  assert.ok(plataforma.llamadas.every(([jwt]) => jwt === JWT));
});

test('a quien ya la tiene se la pone al día con sus vistas, sin crear otra', async (t) => {
  const plataforma = plataformaFalsa({ personas: [LUIS], claves: [{ user_id: LUIS.id, base_id: ACCESO.id, power_key: 'k-luis' }] });
  const base = baseDeClavesFalsa(t, [{ key: 'k-luis', name: 'SIA · luis@antes.test', owner: false, perms: SOLO_LINKS }]);
  assert.deepEqual(await crearPonerAlDiaClaves(plataforma)(JWT, LUIS.id), []);
  assert.deepEqual(base.claves(), [{ key: 'k-luis', name: 'SIA · luis@sia.test', owner: false, perms: SOLO_LAB }]);
  assert.deepEqual(plataforma.claves, [{ user_id: LUIS.id, base_id: ACCESO.id, power_key: 'k-luis' }]);
});

test('si su clave ya no está en la base, le crea otra y la guarda en su lugar', async (t) => {
  const plataforma = plataformaFalsa({ personas: [LUIS], claves: [{ user_id: LUIS.id, base_id: ACCESO.id, power_key: 'k-perdida' }] });
  const base = baseDeClavesFalsa(t);
  assert.deepEqual(await crearPonerAlDiaClaves(plataforma)(JWT, LUIS.id), []);
  const [clave] = base.claves();
  assert.deepEqual(base.claves(), [{ key: clave.key, name: 'SIA · luis@sia.test', owner: false, perms: SOLO_LAB }]);
  assert.deepEqual(plataforma.claves, [{ user_id: LUIS.id, base_id: ACCESO.id, power_key: clave.key }]);
});

for (const [caso, personas] of SIN_VISTAS_DE_LA_BASE) {
  test(`${caso}: le quita su clave de la base y de la instancia`, async (t) => {
    const plataforma = plataformaFalsa({ personas, claves: [{ user_id: ANA.id, base_id: ACCESO.id, power_key: 'k-ana' }] });
    const base = baseDeClavesFalsa(t, [{ key: 'k-ana', name: 'SIA · ana@sia.test', owner: false, perms: SOLO_LINKS }]);
    assert.deepEqual(await crearPonerAlDiaClaves(plataforma)(JWT, ANA.id), []);
    assert.deepEqual([base.claves(), plataforma.claves], [[], []]);
  });
}

test('solo toca la clave de esa persona', async (t) => {
  const plataforma = plataformaFalsa({ personas: [ANA, LUIS], claves: [{ user_id: LUIS.id, base_id: ACCESO.id, power_key: 'k-luis' }] });
  const base = baseDeClavesFalsa(t, [{ key: 'k-luis', name: 'SIA · luis@sia.test', owner: false, perms: SOLO_LINKS }]);
  await crearPonerAlDiaClaves(plataforma)(JWT, ANA.id);
  const nueva = base.claves().find(({ key }) => key !== 'k-luis');
  assert.deepEqual(base.claves(), [{ key: 'k-luis', name: 'SIA · luis@sia.test', owner: false, perms: SOLO_LINKS }, { key: nueva.key, name: 'SIA · ana@sia.test', owner: false, perms: SOLO_LINKS }]);
  assert.deepEqual(plataforma.claves, [{ user_id: LUIS.id, base_id: ACCESO.id, power_key: 'k-luis' }, { user_id: ANA.id, base_id: ACCESO.id, power_key: nueva.key }]);
});

test('si la base no deja gestionar claves, devuelve el motivo y la instancia no guarda nada', async (t) => {
  const plataforma = plataformaFalsa({ personas: [ANA] });
  baseQueRechaza(t);
  assert.deepEqual(await crearPonerAlDiaClaves(plataforma)(JWT, ANA.id), [SIN_PERMISO]);
  assert.deepEqual(plataforma.claves, []);
});

test('si la instancia no deja guardarla, devuelve el motivo', async (t) => {
  const plataforma = plataformaFalsa({ personas: [ANA], falla: { platform_set_person_key: new Error('Clave de poder no válida.') } });
  baseDeClavesFalsa(t);
  assert.deepEqual(await crearPonerAlDiaClaves(plataforma)(JWT, ANA.id), ['Clave de poder no válida.']);
});

test('sin base en la instancia no hace nada en ninguna base; la clave de una base que ya no está solo se olvida', async (t) => {
  const plataforma = plataformaFalsa({ personas: [ANA], conexiones: [], claves: [{ user_id: ANA.id, base_id: 'base-retirada', power_key: 'k-vieja' }] });
  const base = baseDeClavesFalsa(t, [{ key: 'k-vieja', name: 'SIA · ana@sia.test', owner: false, perms: SOLO_LINKS }]);
  assert.deepEqual(await crearPonerAlDiaClaves(plataforma)(JWT, ANA.id), []);
  assert.deepEqual([base.peticiones, plataforma.claves], [[], []]);
});

test('si llegan dos a la vez van de una en una: la segunda pone al día la clave que creó la primera', async (t) => {
  const plataforma = plataformaFalsa({ personas: [ANA] });
  const base = baseDeClavesFalsa(t);
  const ponerAlDia = crearPonerAlDiaClaves(plataforma);
  await Promise.all([ponerAlDia(JWT, ANA.id), ponerAlDia(JWT, ANA.id)]);
  assert.deepEqual([base.peticiones, base.claves().length, plataforma.claves.length], [['POST', 'PATCH'], 1, 1]);
});
