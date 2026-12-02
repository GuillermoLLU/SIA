import { test } from 'node:test';
import assert from 'node:assert/strict';
import { subirSkill } from '../subir.js';
import { baseQueApunta } from './ayudantes.js';
import { DEMO } from './constantes.js';

test('da de alta o cambia la skill y pone sus ficheros de cero', async () => {
  const { base, pasos } = baseQueApunta();
  await subirSkill(base, DEMO);
  const [[paso, , { updated_at: cuando, ...ficha }, prefiere], ...resto] = pasos;
  assert.deepEqual([paso, prefiere, ficha], ['POST /rest/v1/skills', 'resolution=merge-duplicates', { id: 'demo', label: 'Demo', description: '', category: '', version: '1.2.3', enabled: true }]);
  assert.ok(Math.abs(Date.parse(cuando) - Date.now()) < 5000);
  assert.deepEqual(resto, [
    ['DELETE /rest/v1/skill_files', 'eq.demo', undefined, null],
    ['POST /rest/v1/skill_files', null, [{ skill_id: 'demo', path: 'SKILL.md', content: DEMO.ficheros[0].content }, { skill_id: 'demo', path: 'phases/01.md', content: 'fase 1' }], null],
  ]);
});

for (const ficheros of [[], [{ path: 'phases/SKILL.md', content: 'a' }]]) {
  test(`sin SKILL.md (${ficheros.length} ficheros) no toca la base`, async () => {
    const { base, pasos } = baseQueApunta();
    await assert.rejects(subirSkill(base, { id: 'demo', ficheros }), { message: 'sin SKILL.md, omitida' });
    assert.deepEqual(pasos, []);
  });
}

for (const [fallaEn, hechos] of [['POST /rest/v1/skills', 1], ['DELETE /rest/v1/skill_files', 2], ['POST /rest/v1/skill_files', 3]]) {
  test(`si falla ${fallaEn}, da su motivo y no sigue`, async () => {
    const { base, pasos } = baseQueApunta(fallaEn);
    await assert.rejects(subirSkill(base, DEMO), { message: 'no deja' });
    assert.equal(pasos.length, hechos);
  });
}
