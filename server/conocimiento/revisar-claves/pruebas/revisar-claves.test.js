import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearRevisarClaves } from '../revisar-claves.js';
import { baseDeClavesFalsa, baseQueRechaza, plataformaFalsa } from '../../compartido/pruebas/ayudantes.js';
import { ACCESO, ANA, JWT, LUIS, SIN_PERMISO, SOLO_LAB, SOLO_LINKS } from '../../compartido/pruebas/constantes.js';
import { AJENAS, PEPA } from './constantes.js';

test('pone al día las claves de todo el equipo: crea las que faltan, cambia las que hay y quita las de quien ya no debe tenerla', async (t) => {
  const plataforma = plataformaFalsa({ personas: [ANA, LUIS, PEPA], claves: [{ user_id: LUIS.id, base_id: ACCESO.id, power_key: 'k-luis' }, { user_id: PEPA.id, base_id: ACCESO.id, power_key: 'k-pepa' }] });
  const base = baseDeClavesFalsa(t, [{ key: 'k-luis', name: 'SIA · luis@sia.test', owner: false, perms: SOLO_LINKS }, { key: 'k-pepa', name: 'SIA · pepa@sia.test', owner: false, perms: SOLO_LINKS }]);
  assert.deepEqual(await crearRevisarClaves(plataforma)(JWT), []);
  const nueva = base.claves().find(({ name }) => name === 'SIA · ana@sia.test');
  assert.deepEqual(base.claves(), [{ key: 'k-luis', name: 'SIA · luis@sia.test', owner: false, perms: SOLO_LAB }, { key: nueva.key, name: 'SIA · ana@sia.test', owner: false, perms: SOLO_LINKS }]);
  assert.deepEqual(plataforma.claves, [{ user_id: LUIS.id, base_id: ACCESO.id, power_key: 'k-luis' }, { user_id: ANA.id, base_id: ACCESO.id, power_key: nueva.key }]);
});

test('quita de la base las claves de SIA que la instancia no conoce, y deja las suyas, las ajenas a SIA y las del dueño', async (t) => {
  const plataforma = plataformaFalsa({ personas: [LUIS], claves: [{ user_id: LUIS.id, base_id: ACCESO.id, power_key: 'k-luis' }] });
  const base = baseDeClavesFalsa(t, [{ key: 'k-luis', name: 'SIA · luis@sia.test', owner: false, perms: SOLO_LAB }, { key: 'huerfana', name: 'SIA · borrada@sia.test', owner: false, perms: SOLO_LINKS }, ...AJENAS]);
  assert.deepEqual(await crearRevisarClaves(plataforma)(JWT), []);
  assert.deepEqual(base.claves(), [{ key: 'k-luis', name: 'SIA · luis@sia.test', owner: false, perms: SOLO_LAB }, ...AJENAS]);
});

test('sin equipo y sin bases no hace nada', async (t) => {
  const plataforma = plataformaFalsa({ conexiones: [] });
  const base = baseDeClavesFalsa(t, AJENAS);
  assert.deepEqual(await crearRevisarClaves(plataforma)(JWT), []);
  assert.deepEqual(base.peticiones, []);
});

test('si la base no deja gestionar claves, devuelve el motivo de cada persona y el de la limpieza', async (t) => {
  const plataforma = plataformaFalsa({ personas: [ANA] });
  baseQueRechaza(t);
  assert.deepEqual(await crearRevisarClaves(plataforma)(JWT), [SIN_PERMISO, SIN_PERMISO]);
});
